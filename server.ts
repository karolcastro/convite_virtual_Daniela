import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

interface PayloadRsvp {
  nome: string;
  ddi: string;
  telefone: string;
  vaiComparecer: 'sim' | 'nao';
  acompanhantes: string[];
  mensagem: string;
}

// Controle simples de taxa por IP para evitar envios abusivos para a planilha
const RATE_LIMIT_JANELA_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUISICOES = 15;
const historicoRequisicoes = new Map<string, number[]>();

// Trava imediata em memória para números que já confirmaram presença
const telefonesConfirmados = new Set<string>();

function verificarLimiteTaxa(ip: string): boolean {
  const agora = Date.now();
  const registros = (historicoRequisicoes.get(ip) ?? []).filter(
    (timestamp) => agora - timestamp < RATE_LIMIT_JANELA_MS
  );

  if (registros.length >= RATE_LIMIT_MAX_REQUISICOES) {
    historicoRequisicoes.set(ip, registros);
    return false;
  }

  registros.push(agora);
  historicoRequisicoes.set(ip, registros);

  if (historicoRequisicoes.size > 500) {
    for (const [chave, lista] of historicoRequisicoes.entries()) {
      const ativos = lista.filter((ts) => agora - ts < RATE_LIMIT_JANELA_MS);
      if (ativos.length === 0) {
        historicoRequisicoes.delete(chave);
      } else {
        historicoRequisicoes.set(chave, ativos);
      }
    }
  }

  return true;
}

function limparTexto(valor: unknown, tamanhoMaximo: number): string {
  if (typeof valor !== 'string') {
    return '';
  }
  return valor
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, tamanhoMaximo);
}

// Evita injeção de fórmulas caso o texto comece com =, +, - ou @ na planilha
function sanitizarCelulaPlanilha(texto: string): string {
  if (/^[=+\-@\t\r]/.test(texto)) {
    return `'${texto}`;
  }
  return texto;
}

function extrairDdiETelefone(telefoneBruto: string): { ddi: string; telefone: string } {
  const limpo = limparTexto(telefoneBruto, 30);
  const apenasDigitos = limpo.replace(/\D/g, '');
  if (!apenasDigitos) {
    return { ddi: '55', telefone: '' };
  }

  if (apenasDigitos.startsWith('55') && apenasDigitos.length >= 12 && apenasDigitos.length <= 13) {
    return { ddi: '55', telefone: apenasDigitos.slice(2) };
  }

  return { ddi: '55', telefone: apenasDigitos };
}

function validarPayloadRsvp(body: unknown): { dados?: PayloadRsvp; erro?: string } {
  if (!body || typeof body !== 'object') {
    return { erro: 'Dados de confirmação inválidos.' };
  }

  const entrada = body as Record<string, unknown>;
  const nome = limparTexto(entrada.nome, 120);
  if (!nome) {
    return { erro: 'Por favor, informe seu nome completo para confirmar.' };
  }

  const vaiComparecer = entrada.vaiComparecer;
  if (vaiComparecer !== 'sim' && vaiComparecer !== 'nao') {
    return { erro: 'Informe se você poderá comparecer.' };
  }

  const { ddi, telefone } = extrairDdiETelefone(
    typeof entrada.telefone === 'string' ? entrada.telefone : ''
  );
  if (telefone.length < 10 || telefone.length > 11) {
    return { erro: 'Por favor, informe um telefone válido com DDD (ex: 11 99999-9999).' };
  }

  const mensagem = limparTexto(entrada.mensagem, 500);

  let acompanhantes: string[] = [];
  if (vaiComparecer === 'sim' && Array.isArray(entrada.acompanhantes)) {
    if (entrada.acompanhantes.length > 1) {
      return { erro: 'É permitido informar no máximo 1 acompanhante.' };
    }
    acompanhantes = entrada.acompanhantes.map((item) => limparTexto(item, 120));
    if (acompanhantes.some((item) => !item)) {
      return { erro: 'Por favor, informe o nome completo do acompanhante.' };
    }
  }

  return {
    dados: {
      nome,
      ddi,
      telefone,
      vaiComparecer,
      acompanhantes,
      mensagem,
    },
  };
}

const HOSTS_GOOGLE_PERMITIDOS = new Set([
  'script.google.com',
  'script.googleusercontent.com',
]);

function validarUrlAppsScript(urlBruta: string): string | null {
  try {
    const parsed = new URL(urlBruta);
    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'script.google.com' ||
      !parsed.pathname.startsWith('/macros/s/') ||
      !parsed.pathname.endsWith('/exec')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function validarUrlRedirecionamentoGoogle(
  destinoBruto: string,
  urlAtual: string
): { url?: string; pediuLogin?: boolean } {
  try {
    const resolvido = new URL(destinoBruto, urlAtual);
    if (resolvido.protocol !== 'https:') {
      return {};
    }
    if (resolvido.hostname === 'accounts.google.com') {
      return { pediuLogin: true };
    }
    if (!HOSTS_GOOGLE_PERMITIDOS.has(resolvido.hostname)) {
      return {};
    }
    return { url: resolvido.toString() };
  } catch {
    return {};
  }
}

function diagnosticarHtmlAppsScript(
  html: string,
  status: number,
  hostFinal: string
): string | null {
  if (/accounts\.google\.com|ServiceLogin/i.test(html)) {
    return 'A planilha pediu login do Google. No Apps Script, defina "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" e faça uma nova implantação.';
  }

  const textoVisivel = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (
    status === 404 ||
    /Page Not Found|file you have requested does not exist|arquivo solicitado não existe/i.test(
      textoVisivel
    )
  ) {
    return `O endereço configurado em GOOGLE_SHEETS_WEBHOOK_URL não foi encontrado no Google (HTTP ${status}, ${hostFinal}). Copie a URL exata em Implantar → Gerenciar implantações e atualize a variável.`;
  }

  if (/Script function not found:\s*doPost/i.test(textoVisivel)) {
    return 'O Apps Script da planilha não possui a função doPost salva na implantação ativa. Salve o código e publique uma nova versão.';
  }

  if (
    /You do not have permission|permission to call|autoriza|Authorization is required/i.test(
      textoVisivel
    )
  ) {
    return 'O Apps Script precisa ser autorizado na conta Google da planilha. Abra o Apps Script, execute uma vez para conceder permissão e publique novamente.';
  }

  if (/unable to open the file|não foi possível abrir o arquivo/i.test(textoVisivel)) {
    return `O Google recusou abrir o Apps Script da planilha (HTTP ${status}, ${hostFinal}). Confira se a implantação ativa usa "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" e se a URL salva em GOOGLE_SHEETS_WEBHOOK_URL é a mesma de Gerenciar implantações.`;
  }

  if (/Cannot read properties of null|getActiveSheet|getActiveSpreadsheet/i.test(textoVisivel)) {
    return 'O Apps Script precisa estar vinculado à planilha (criado em Extensões → Apps Script dentro da planilha) para acessar a aba ativa.';
  }

  if (
    /class=["']errorMessage["']|TypeError:|ReferenceError:|SyntaxError:|Exception:/i.test(html)
  ) {
    return 'O código do Apps Script da planilha retornou um erro ao salvar. Revise a função doPost e publique uma nova versão da implantação.';
  }

  return null;
}

async function enviarParaPlanilhaGoogle(
  webhookUrl: string,
  dados: PayloadRsvp
): Promise<{ duplicado?: boolean; erroMensagem?: string }> {
  const dataConfirmacao = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());

  const corpoJson = JSON.stringify({
    nomeConvite: sanitizarCelulaPlanilha(dados.nome),
    ddi: dados.ddi,
    telefone: sanitizarCelulaPlanilha(dados.telefone),
    presenca: dados.vaiComparecer === 'sim' ? 'Confirmado' : 'Não comparecerá',
    quantidadeAcompanhantes: dados.acompanhantes.length,
    acompanhantes: sanitizarCelulaPlanilha(
      dados.acompanhantes.length > 0 ? dados.acompanhantes.join(', ') : 'Apenas o convidado'
    ),
    recado: sanitizarCelulaPlanilha(dados.mensagem),
    dataHora: dataConfirmacao,
  });

  const executarEnvio = async () => {
    let urlAtual = webhookUrl;
    let metodo: 'POST' | 'GET' = 'POST';
    let resposta: globalThis.Response | null = null;

    for (let tentativa = 0; tentativa <= 3; tentativa++) {
      resposta = await fetch(urlAtual, {
        method: metodo,
        headers:
          metodo === 'POST'
            ? {
                'Content-Type': 'text/plain;charset=utf-8',
                Accept: 'application/json, text/plain, */*',
              }
            : { Accept: 'application/json, text/plain, */*' },
        body: metodo === 'POST' ? corpoJson : undefined,
        redirect: 'manual',
        signal: AbortSignal.timeout(20000),
      });

      if ([301, 302, 303, 307, 308].includes(resposta.status)) {
        const location = resposta.headers.get('location');
        if (!location) {
          break;
        }

        const destino = validarUrlRedirecionamentoGoogle(location, urlAtual);
        if (destino.pediuLogin) {
          return {
            status: resposta.status,
            ok: false,
            hostFinal: 'accounts.google.com',
            textoResposta: '',
            pediuLogin: true,
          };
        }
        if (!destino.url) {
          throw new Error('REDIRECIONAMENTO_NAO_PERMITIDO');
        }

        urlAtual = destino.url;
        metodo = resposta.status === 307 || resposta.status === 308 ? metodo : 'GET';
        continue;
      }

      break;
    }

    if (!resposta) {
      return null;
    }

    const textoResposta = await resposta.text();
    const hostFinal = (() => {
      try {
        return new URL(urlAtual).hostname;
      } catch {
        return '';
      }
    })();

    return {
      status: resposta.status,
      ok: resposta.ok,
      hostFinal,
      textoResposta,
      pediuLogin: false,
    };
  };

  let resultadoFetch: Awaited<ReturnType<typeof executarEnvio>> = null;
  try {
    resultadoFetch = await executarEnvio();
    if (resultadoFetch && [502, 503, 504].includes(resultadoFetch.status)) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      resultadoFetch = await executarEnvio();
    }
  } catch (err) {
    if (err instanceof Error && err.message === 'REDIRECIONAMENTO_NAO_PERMITIDO') {
      return {
        erroMensagem: 'O servidor da planilha retornou um redirecionamento não permitido.',
      };
    }
    const ehTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    if (ehTimeout) {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
    resultadoFetch = await executarEnvio();
  }

  if (!resultadoFetch) {
    return {
      erroMensagem:
        'Não foi possível conectar à planilha do Google agora. Tente novamente em instantes.',
    };
  }

  if (resultadoFetch.pediuLogin) {
    return {
      erroMensagem:
        'A planilha pediu login do Google. No Apps Script, defina "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" e faça uma nova implantação.',
    };
  }

  const { textoResposta, hostFinal } = resultadoFetch;
  const resposta = { status: resultadoFetch.status, ok: resultadoFetch.ok };

  if (hostFinal === 'accounts.google.com') {
    return {
      erroMensagem:
        'A planilha pediu login do Google. No Apps Script, defina "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" e faça uma nova implantação.',
    };
  }

  const erroHtml = diagnosticarHtmlAppsScript(textoResposta, resposta.status, hostFinal);
  if (erroHtml) {
    return { erroMensagem: erroHtml };
  }

  if (!resposta.ok) {
    const mensagemStatus =
      resposta.status === 401 || resposta.status === 403
        ? 'A planilha recusou o acesso. No Apps Script, confirme "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" em uma nova implantação.'
        : resposta.status === 404
          ? 'O link do Apps Script configurado não foi encontrado. Atualize GOOGLE_SHEETS_WEBHOOK_URL com a URL da implantação ativa.'
          : `A planilha respondeu com erro (HTTP ${resposta.status}). Tente novamente em instantes.`;
    return { erroMensagem: mensagemStatus };
  }

  const textoLimpo = textoResposta.trim();
  let jsonResposta: { ok?: boolean; duplicado?: boolean } | null = null;
  if (textoLimpo) {
    try {
      jsonResposta = JSON.parse(textoLimpo) as { ok?: boolean; duplicado?: boolean };
    } catch {
      if (
        hostFinal === 'script.googleusercontent.com' &&
        !/<html|<!doctype/i.test(textoLimpo)
      ) {
        return { duplicado: false };
      }
      return {
        erroMensagem:
          'A planilha retornou uma resposta inválida. Verifique o código doPost no Apps Script e publique uma nova versão.',
      };
    }
  }

  if (jsonResposta?.duplicado) {
    return { duplicado: true };
  }

  if (jsonResposta && jsonResposta.ok === false) {
    return { erroMensagem: 'A planilha recusou o registro desta confirmação. Tente novamente.' };
  }

  return { duplicado: false };
}

async function iniciarServidor() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/confirmar-presenca', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'desconhecido';
    if (!verificarLimiteTaxa(ip)) {
      res.status(429).json({
        ok: false,
        erro: 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const { dados, erro } = validarPayloadRsvp(req.body);
    if (erro || !dados) {
      res.status(400).json({ ok: false, erro: erro ?? 'Dados inválidos.' });
      return;
    }

    if (telefonesConfirmados.has(dados.telefone)) {
      res.status(409).json({
        ok: false,
        codigo: 'TELEFONE_JA_CONFIRMADO',
        erro: 'Este número de telefone já confirmou presença! Não é necessário enviar novamente.',
      });
      return;
    }

    const urlConfigurada = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() || '';
    if (!urlConfigurada) {
      res.status(422).json({
        ok: false,
        codigo: 'PLANILHA_NAO_CONFIGURADA',
        erro: 'Configure a variável GOOGLE_SHEETS_WEBHOOK_URL em Settings → Secrets com o link do Apps Script da sua planilha do Google Drive.',
      });
      return;
    }

    const webhookUrlValida = validarUrlAppsScript(urlConfigurada);
    if (!webhookUrlValida) {
      res.status(422).json({
        ok: false,
        erro: 'O link configurado em GOOGLE_SHEETS_WEBHOOK_URL precisa ser um endereço válido do Google Apps Script (https://script.google.com/macros/s/.../exec).',
      });
      return;
    }

    try {
      const resultadoPlanilha = await enviarParaPlanilhaGoogle(webhookUrlValida, dados);

      if (resultadoPlanilha.erroMensagem) {
        res.status(422).json({
          ok: false,
          erro: resultadoPlanilha.erroMensagem,
        });
        return;
      }

      telefonesConfirmados.add(dados.telefone);

      if (resultadoPlanilha.duplicado) {
        res.status(409).json({
          ok: false,
          codigo: 'TELEFONE_JA_CONFIRMADO',
          erro: 'Este número de telefone já confirmou presença! Não é necessário enviar novamente.',
        });
        return;
      }

      res.status(200).json({ ok: true });
    } catch (err) {
      const ehTimeout =
        err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      res.status(422).json({
        ok: false,
        erro: ehTimeout
          ? 'A planilha demorou demais para responder. Tente novamente em alguns segundos.'
          : 'Não foi possível conectar à planilha do Google agora. Tente novamente em instantes.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://0.0.0.0:${port}`);
  });
}

iniciarServidor();
