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
    if (entrada.acompanhantes.length > 10) {
      return { erro: 'Número máximo de acompanhantes excedido.' };
    }
    acompanhantes = entrada.acompanhantes.map((item) => limparTexto(item, 120));
    if (acompanhantes.some((item) => !item)) {
      return { erro: 'Por favor, informe o nome completo de cada acompanhante.' };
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

async function enviarParaPlanilhaGoogle(
  webhookUrl: string,
  dados: PayloadRsvp
): Promise<{ duplicado?: boolean }> {
  const dataConfirmacao = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());

  const corpo = {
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
  };

  const resposta = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
    redirect: 'follow',
    signal: AbortSignal.timeout(12000),
  });

  const textoResposta = await resposta.text();
  const hostFinal = (() => {
    try {
      return new URL(resposta.url).hostname;
    } catch {
      return '';
    }
  })();

  // Se o Apps Script estiver privado, o Google redireciona para accounts.google.com
  if (
    hostFinal === 'accounts.google.com' ||
    /accounts\.google\.com|ServiceLogin/i.test(textoResposta)
  ) {
    throw new Error('PERMISSAO_APPS_SCRIPT');
  }

  if (!resposta.ok) {
    throw new Error(`HTTP_${resposta.status}`);
  }

  let jsonResposta: { ok?: boolean; duplicado?: boolean } | null = null;
  try {
    jsonResposta = JSON.parse(textoResposta) as { ok?: boolean; duplicado?: boolean };
  } catch {
    throw new Error('RESPOSTA_INVALIDA_APPS_SCRIPT');
  }

  if (jsonResposta?.duplicado) {
    return { duplicado: true };
  }

  if (!jsonResposta?.ok) {
    throw new Error('RESPOSTA_INVALIDA_APPS_SCRIPT');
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
      const mensagemErro = err instanceof Error ? err.message : '';
      if (mensagemErro === 'PERMISSAO_APPS_SCRIPT') {
        res.status(422).json({
          ok: false,
          erro: 'A planilha pediu login do Google. No Apps Script, vá em Implantar → Gerenciar implantações → Editar, mude "Quem pode acessar" para "Qualquer pessoa" e clique em Implantar.',
        });
        return;
      }

      res.status(422).json({
        ok: false,
        erro: 'Não foi possível registrar na planilha agora. Verifique se o Apps Script foi implantado com acesso para "Qualquer pessoa" e tente novamente.',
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
