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

    const resposta = await fetch(webhookUrlValida, {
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

    if (
      hostFinal === 'accounts.google.com' ||
      /accounts\.google\.com|ServiceLogin/i.test(textoResposta)
    ) {
      res.status(422).json({
        ok: false,
        erro: 'A planilha pediu login do Google. No Apps Script, defina "Quem pode acessar" como "Qualquer pessoa" e faça uma nova implantação.',
      });
      return;
    }

    if (!resposta.ok) {
      res.status(422).json({
        ok: false,
        erro: 'Não foi possível registrar na planilha agora. Tente novamente em instantes.',
      });
      return;
    }

    const jsonResposta = JSON.parse(textoResposta) as { ok?: boolean; duplicado?: boolean };
    telefonesConfirmados.add(dados.telefone);

    if (jsonResposta?.duplicado) {
      res.status(409).json({
        ok: false,
        codigo: 'TELEFONE_JA_CONFIRMADO',
        erro: 'Este número de telefone já confirmou presença! Não é necessário enviar novamente.',
      });
      return;
    }

    if (!jsonResposta?.ok) {
      res.status(422).json({
        ok: false,
        erro: 'A planilha retornou uma resposta inesperada. Tente novamente.',
      });
      return;
    }

    res.status(200).json({ ok: true });
  } catch {
    res.status(422).json({
      ok: false,
      erro: 'Não foi possível registrar na planilha agora. Tente novamente em instantes.',
    });
  }
}
