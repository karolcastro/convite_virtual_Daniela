interface ServerlessRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface PayloadRsvp {
  nome: string;
  ddi: string;
  telefone: string;
  vaiComparecer: 'sim' | 'nao';
  acompanhantes: string[];
  mensagem: string;
}

const RATE_LIMIT_JANELA_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUISICOES = 15;
const historicoRequisicoes = new Map<string, number[]>();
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
  let entradaBruta = body;
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(entradaBruta)) {
    entradaBruta = entradaBruta.toString('utf8');
  }
  if (typeof entradaBruta === 'string') {
    try {
      entradaBruta = JSON.parse(entradaBruta);
    } catch {
      return { erro: 'Dados de confirmação inválidos.' };
    }
  }

  if (!entradaBruta || typeof entradaBruta !== 'object') {
    return { erro: 'Dados de confirmação inválidos.' };
  }

  const entrada = entradaBruta as Record<string, unknown>;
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
    return `O endereço configurado em GOOGLE_SHEETS_WEBHOOK_URL não foi encontrado no Google (HTTP ${status}, ${hostFinal}). Copie a URL exata em Implantar → Gerenciar implantações, salve nas Environment Variables do Vercel e clique em Redeploy.`;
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
    return `O Google recusou abrir o Apps Script da planilha (HTTP ${status}, ${hostFinal}). Confira se a implantação ativa usa "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" e se a URL salva em GOOGLE_SHEETS_WEBHOOK_URL é a mesma de Gerenciar implantações (com Redeploy feito no Vercel).`;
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

async function enviarRequisicaoAppsScript(
  webhookUrl: string,
  corpoJson: string
): Promise<{
  status: number;
  ok: boolean;
  hostFinal: string;
  textoResposta: string;
  pediuLogin?: boolean;
}> {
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
        // Google Apps Script responde 302 após executar o doPost para ler o retorno via GET
        metodo = resposta.status === 307 || resposta.status === 308 ? metodo : 'GET';
        continue;
      }

      break;
    }

    if (!resposta) {
      throw new Error('SEM_RESPOSTA_APPS_SCRIPT');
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
    };
  };

  try {
    const primeiroResultado = await executarEnvio();
    if ([502, 503, 504].includes(primeiroResultado.status)) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return await executarEnvio();
    }
    return primeiroResultado;
  } catch (err) {
    const ehTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    if (ehTimeout || (err instanceof Error && err.message === 'REDIRECIONAMENTO_NAO_PERMITIDO')) {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return await executarEnvio();
  }
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, erro: 'Método não permitido.' });
    return;
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const ip =
    (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'desconhecido';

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
      erro: 'Configure a variável GOOGLE_SHEETS_WEBHOOK_URL nas Environment Variables do Vercel com o link do Apps Script da sua planilha.',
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

    const resultado = await enviarRequisicaoAppsScript(webhookUrlValida, JSON.stringify(corpo));

    if (resultado.pediuLogin || resultado.hostFinal === 'accounts.google.com') {
      res.status(422).json({
        ok: false,
        erro: 'A planilha pediu login do Google. No Apps Script, defina "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" e faça uma nova implantação.',
      });
      return;
    }

    const erroHtml = diagnosticarHtmlAppsScript(
      resultado.textoResposta,
      resultado.status,
      resultado.hostFinal
    );
    if (erroHtml) {
      res.status(422).json({ ok: false, erro: erroHtml });
      return;
    }

    if (!resultado.ok) {
      const mensagemStatus =
        resultado.status === 401 || resultado.status === 403
          ? 'A planilha recusou o acesso. No Apps Script, confirme "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" em uma nova implantação.'
          : resultado.status === 404
            ? 'O link do Apps Script configurado não foi encontrado. Atualize GOOGLE_SHEETS_WEBHOOK_URL com a URL da implantação ativa.'
            : `A planilha respondeu com erro (HTTP ${resultado.status}). Tente novamente em instantes.`;
      res.status(422).json({ ok: false, erro: mensagemStatus });
      return;
    }

    const textoLimpo = resultado.textoResposta.trim();
    let jsonResposta: { ok?: boolean; duplicado?: boolean } | null = null;
    if (textoLimpo) {
      try {
        jsonResposta = JSON.parse(textoLimpo) as { ok?: boolean; duplicado?: boolean };
      } catch {
        // Se o Google redirecionou para script.googleusercontent.com sem erro HTML, o doPost concluiu com sucesso
        if (
          resultado.hostFinal === 'script.googleusercontent.com' &&
          !/<html|<!doctype/i.test(textoLimpo)
        ) {
          telefonesConfirmados.add(dados.telefone);
          res.status(200).json({ ok: true });
          return;
        }
        res.status(422).json({
          ok: false,
          erro: 'A planilha retornou uma resposta inválida. Verifique o código doPost no Apps Script e publique uma nova versão.',
        });
        return;
      }
    }

    if (jsonResposta?.duplicado) {
      telefonesConfirmados.add(dados.telefone);
      res.status(409).json({
        ok: false,
        codigo: 'TELEFONE_JA_CONFIRMADO',
        erro: 'Este número de telefone já confirmou presença! Não é necessário enviar novamente.',
      });
      return;
    }

    if (jsonResposta && jsonResposta.ok === false) {
      res.status(422).json({
        ok: false,
        erro: 'A planilha recusou o registro desta confirmação. Tente novamente.',
      });
      return;
    }

    telefonesConfirmados.add(dados.telefone);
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
}
