import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Heart,
  Loader2,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';

/* ============================================================================
 * CONFIGURAÇÃO DO CONVITE — EDITE SEUS LINKS, FOTOS E DADOS AQUI
 * ============================================================================
 * Todas as informações personalizáveis (fotos da aniversariante, fotos do
 * dress code, link do Google Forms, chave Pix e WhatsApp) estão centralizadas
 * neste bloco para facilitar qualquer alteração futura.
 * ========================================================================== */
const CONFIGURACAO_CONVITE = {
  // Nome e título principal do evento
  nomeAniversariante: 'Daniela',
  tituloCompleto: 'Daniela — 15 Anos',
  subtituloCapa: 'Sábado · 20 de Fevereiro de 2027',

  // Imagem de fundo aplicada em todo o convite (capa, página principal e rodapé)
  imagemFundo: '/src/assets/images/fundo_glitter_convite.jpg',

  // Imagem do envelope fechado clicável exibido na tela inicial (capa)
  imagemEnvelopeCapa: '/src/assets/images/envelope_convite_daniela_1795998686407.jpg',

  // Data e horário oficial da festa (usado na exibição e na contagem regressiva)
  // Formato ISO com fuso horário de Brasília (-03:00): 20/02/2027 às 18:30:00
  dataEventoISO: '2027-02-20T18:30:00-03:00',
  dataFormatada: 'Sábado, 20 de Fevereiro de 2027',
  horarioFormatado: 'Das 18:30 às 01:00',

  // Mensagem de convite exibida logo abaixo do cabeçalho
  mensagemConvite:
    'Chegou o momento de celebrar um dos capítulos mais especiais da minha história. Quero compartilhar essa noite mágica, cheia de música, alegria e boas lembranças ao lado das pessoas que fazem parte da minha vida. Sua presença tornará essa festa inesquecível!',

  // Localização exata e link direto no Google Maps
  localNome: 'Buffet Mediterrâneo',
  localEndereco: 'R. Maria Cândida, 578 - Vila Guilherme, São Paulo - SP, 02071-001',
  linkGoogleMaps:
    'https://www.google.com/maps/search/?api=1&query=R.+Maria+C%C3%A2ndida,+578+-+Vila+Guilherme,+S%C3%A3o+Paulo+-+SP,+02071-001',

  // --------------------------------------------------------------------------
  // GALERIA "MOMENTOS": Substitua os caminhos abaixo pelas 3 fotos da Daniela.
  // Você pode usar arquivos locais (ex: "/fotos/daniela-1.jpg") ou links diretos.
  // --------------------------------------------------------------------------
  fotosMomentos: [
    {
      id: 1,
      url: '/src/assets/images/daniela_momento_1.jpg',
      legenda: 'Doce infância',
      alt: 'Daniela pequena sorrindo com vestidinho vermelho de bolinhas',
      objectPosition: 'object-center',
    },
    {
      id: 2,
      url: '/src/assets/images/daniela_momento_2.jpg',
      legenda: 'Sorriso que ilumina',
      alt: 'Daniela sorrindo com laço rosa apoiando o rosto nas mãos',
      objectPosition: 'object-center',
    },
    {
      id: 3,
      url: '/src/assets/images/daniela_momento_3.jpg',
      legenda: 'Pronta para sonhar',
      alt: 'Daniela com vestido floral sentada sorrindo',
      objectPosition: 'object-center',
    },
  ],

  // --------------------------------------------------------------------------
  // DRESS CODE (TRAJE): Substitua as imagens se desejar outras referências.
  // O filtro preto e branco (grayscale) é aplicado automaticamente via CSS.
  // --------------------------------------------------------------------------
  dressCode: {
    titulo: 'Dress Code: Esporte Fino',
    descricao:
      'Para deixar essa noite ainda mais especial e harmoniosa, sugerimos traje Esporte Fino — combinações elegantes, contemporâneas e confortáveis para celebrar conosco na pista de dança.',
    inspiracaoMasculina: {
      url: '/src/assets/images/dresscode_masculino_1795997929024.jpg',
      legenda: 'Inspiração Masculina',
      alt: 'Referência de traje Esporte Fino masculino em preto e branco',
    },
    inspiracaoFeminina: {
      url: '/src/assets/images/dresscode_feminino_1795997929878.jpg',
      legenda: 'Inspiração Feminina',
      alt: 'Referência de traje Esporte Fino feminino em preto e branco',
    },
  },

  // --------------------------------------------------------------------------
  // LISTA DE PRESENTES & CHAVE PIX:
  // Edite a chave Pix, o nome do titular e, se quiser usar uma loja externa,
  // cole o endereço em "linkExternoOpcional".
  // --------------------------------------------------------------------------
  presentes: {
    textoIntroducao:
      'Sua presença é o meu maior presente, mas se desejar me mimar, preparei uma lista especial com muito carinho.',
    // Chave Pix da aniversariante (sem espaços para colar direto no banco):
    chavePix: '11970668326',
    chavePixExibicao: '(11) 97066-8326',
    tipoChavePix: 'Celular',
    titularPix: 'Daniela (Aniversariante)',
    valorMinimoPix: 'R$ 150,00',
    // OPCIONAL: Se preferir direcionar também para uma lista externa (ex: Amazon, Riachuelo, iCasei), cole o link abaixo:
    linkExternoOpcional: '',
    sugestoes: [
      {
        titulo: 'Perfumes e Body Splash',
        opcoes: [
          "Victoria's Secret",
          'Carolina Herrera 212',
          'Linha Dream (O Boticário)',
        ],
      },
      {
        titulo: 'Joias e Acessórios',
        opcoes: ['Life by Vivara', 'Rommanel'],
      },
      {
        titulo: 'Make Up e Skin Care',
        opcoes: ['Océane', 'MAC', 'Boca Rosa', 'Bruna Tavares'],
      },
    ],
  },

  // --------------------------------------------------------------------------
  // CONFIRMAÇÃO DE PRESENÇA (RSVP) — LINK DO GOOGLE FORMS:
  // COLE AQUI O LINK DO SEU GOOGLE FORMS (ex: "https://docs.google.com/forms/d/e/.../viewform").
  // Quando preenchido, o botão "Confirmar Presença" abrirá diretamente o seu
  // formulário para que todas as respostas caiam na planilha privada da Daniela.
  // Enquanto estiver vazio (""), o botão abre o modal interativo de confirmação.
  // --------------------------------------------------------------------------
  linkGoogleForms: '',

  // --------------------------------------------------------------------------
  // CONTATO DOS PAIS / ORGANIZAÇÃO (WHATSAPP DA MÃE DA ANIVERSARIANTE)
  // --------------------------------------------------------------------------
  contatoMae: {
    texto:
      'Caso os pais queiram falar diretamente com a organização da festa, entre em contato com a mãe da aniversariante:',
    nome: 'Dione',
    telefoneExibicao: '(11) 99167-4141',
    // Número no formato internacional sem traços ou espaços: 55 + DDD + Número
    numeroWhatsApp: '5511991674141',
    mensagemPadrao:
      'Olá Dione! Gostaria de falar sobre a festa de 15 anos da Daniela.',
  },
};

/* ============================================================================
 * COMPONENTE: GLITTER DOURADO INTENSO E CINTILANTE (HTML5 CANVAS)
 * Reproduz com fidelidade o brilho abundante de flocos dourados em cascata
 * da imagem de referência, harmonizando com os detalhes em rosé gold.
 * ========================================================================== */
function GoldGlitterCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Paleta fiel ao glitter dourado metálico da referência + toques sutis de champanhe e rosé
    const palette = [
      '255, 223, 128', // Ouro luminoso claro
      '244, 196, 68',  // Ouro vibrante clássico
      '218, 165, 32',  // Ouro metálico intenso
      '255, 244, 198', // Brilho especular champanhe
      '204, 146, 38',  // Ouro âmbar profundo
      '236, 189, 174', // Toque rosé dourado para unir a paleta da festa
    ];

    interface GlitterFlake {
      x: number;
      y: number;
      size: number;
      depth: number;
      speedY: number;
      speedX: number;
      swayPhase: number;
      swaySpeed: number;
      swayAmp: number;
      baseAlpha: number;
      phase: number;
      twinkleSpeed: number;
      color: string;
      kind: 'speck' | 'glint';
      zone: 'top' | 'middle' | 'bottom';
    }

    const pickZoneY = (zone: 'top' | 'middle' | 'bottom', h: number) => {
      if (zone === 'top') {
        // Cascata fina no topo, diluindo suavemente para baixo
        return Math.pow(Math.random(), 1.65) * (h * 0.52);
      }
      if (zone === 'bottom') {
        // Poeira dourada delicada subindo suavemente da base
        return h - Math.pow(Math.random(), 1.65) * (h * 0.44);
      }
      // Micropontos flutuando suavemente por toda a tela
      return Math.random() * h;
    };

    const createParticles = (count: number): GlitterFlake[] =>
      Array.from({ length: count }, () => {
        const r = Math.random();
        const zone: 'top' | 'middle' | 'bottom' =
          r < 0.34 ? 'top' : r < 0.6 ? 'bottom' : 'middle';
        const kind: 'speck' | 'glint' = Math.random() > 0.84 ? 'glint' : 'speck';
        const depth = 0.5 + Math.random() * 0.75;

        const baseSpeedY =
          zone === 'top'
            ? (Math.random() * 0.28 + 0.14) * depth
            : zone === 'bottom'
              ? -(Math.random() * 0.26 + 0.13) * depth
              : (Math.random() < 0.62 ? -1 : 1) * (Math.random() * 0.24 + 0.11) * depth;

        return {
          x: Math.random() * width,
          y: pickZoneY(zone, height),
          // Pontos finos e delicados com leve variação de profundidade (0.35px a 1.1px)
          size:
            kind === 'glint'
              ? (Math.random() * 0.45 + 0.52) * (0.8 + depth * 0.25)
              : (Math.random() * 0.5 + 0.32) * (0.8 + depth * 0.22),
          depth,
          speedY: baseSpeedY,
          speedX: (Math.random() - 0.5) * 0.14 * depth,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: Math.random() * 0.012 + 0.007,
          swayAmp: (Math.random() * 0.22 + 0.1) * depth,
          baseAlpha:
            zone === 'middle'
              ? Math.random() * 0.36 + 0.16
              : Math.random() * 0.46 + 0.2,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: Math.random() * 0.026 + 0.014,
          color: palette[Math.floor(Math.random() * palette.length)],
          kind,
          zone,
        };
      });

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();
    const particleCount = width < 640 ? 220 : 340;
    let particles = createParticles(particleCount);

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (animate) {
          p.swayPhase += p.swaySpeed;
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(p.swayPhase) * p.swayAmp;
          p.phase += p.twinkleSpeed;

          if (p.zone === 'top' && p.y > height * 0.56) {
            p.y = -4;
            p.x = Math.random() * width;
          } else if (p.zone === 'bottom' && p.y < height * 0.48) {
            p.y = height + 4;
            p.x = Math.random() * width;
          } else if (p.zone === 'middle') {
            if (p.y < -8) {
              p.y = height + 8;
              p.x = Math.random() * width;
            } else if (p.y > height + 8) {
              p.y = -8;
              p.x = Math.random() * width;
            }
          }

          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }

        // Suavização nas bordas de entrada/saída para nenhum ponto sumir bruscamente
        let edgeFade = 1;
        if (p.zone === 'top') {
          const limiteTop = height * 0.56;
          if (p.y < 36) edgeFade = Math.max(0, p.y / 36);
          else if (p.y > limiteTop - 90) edgeFade = Math.max(0, (limiteTop - p.y) / 90);
        } else if (p.zone === 'bottom') {
          const limiteBottom = height * 0.48;
          if (p.y > height - 36) edgeFade = Math.max(0, (height - p.y) / 36);
          else if (p.y < limiteBottom + 90) edgeFade = Math.max(0, (p.y - limiteBottom) / 90);
        }

        // Cintilação orgânica e bem suave
        const sparkleWave = Math.pow((Math.sin(p.phase) + 1) * 0.5, 1.55);
        const alpha = Math.min(0.86, p.baseAlpha * (0.28 + sparkleWave * 0.84) * edgeFade);

        if (alpha <= 0.015) continue;

        // Halo dourado ultra suave em partículas cintilantes
        if (p.kind === 'glint' && alpha > 0.24) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.16).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Micro brilho em cruz delicado apenas nos pontos no pico de cintilação
        if (p.kind === 'glint' && alpha > 0.32) {
          const arm = p.size * 3.1;
          ctx.strokeStyle = `rgba(255, 244, 206, ${(alpha * 0.6).toFixed(3)})`;
          ctx.lineWidth = 0.45;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }

      if (animate) {
        animationFrameId = window.requestAnimationFrame(() => drawFrame(true));
      }
    };

    if (prefersReducedMotion) {
      drawFrame(false);
    } else {
      drawFrame(true);
    }

    const handleResize = () => {
      setupSize();
      particles = createParticles(window.innerWidth < 640 ? 180 : 290);
      if (prefersReducedMotion) {
        drawFrame(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-100"
    />
  );
}

/* ============================================================================
 * ORNAMENTO DIVISOR EM DOURADO E ROSÉ GOLD (LINHA FINA + LOSANGO DELICADO)
 * ========================================================================== */
function OrnamentalDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex w-full max-w-[230px] items-center justify-center gap-3 ${className}`}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/75 to-[#f4c2c2]/90" />
      <span className="h-2 w-2 rotate-45 border border-[#f5d576] bg-[#e0bfb8]/45 shadow-[0_0_10px_rgba(212,175,55,0.65)]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#d4af37]/75 to-[#f4c2c2]/90" />
    </div>
  );
}

/* ============================================================================
 * COMPONENTE DE IMAGEM RESILIENTE (FALLBACK ELEGANTE EM ROSÉ GOLD)
 * Garante que nunca apareça uma moldura quebrada caso um link seja alterado.
 * ========================================================================== */
function LuxuryPhoto({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#171414] via-[#110f0f] to-[#0c0a0a] p-6 text-center">
        <Sparkles className="mb-3 h-6 w-6 text-[#e0bfb8]/70" strokeWidth={1.3} />
        <p className="font-serif-luxury text-base text-[#f4c2c2]">{fallbackTitle}</p>
        <p className="mt-1 text-xs text-[#b8aca8]">Espaço reservado para foto</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}

/* ============================================================================
 * HOOK DE CONTAGEM REGRESSIVA EM TEMPO REAL
 * Calcula Dias, Horas, Minutos e Segundos até 20/02/2027 às 18:30:00.
 * ========================================================================== */
interface CountdownState {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
  encerrado: boolean;
}

function useCountdown(targetIso: string): CountdownState {
  const compute = (): CountdownState => {
    const targetMs = new Date(targetIso).getTime();
    const diff = targetMs - Date.now();

    if (Number.isNaN(targetMs) || diff <= 0) {
      return { dias: 0, horas: 0, minutos: 0, segundos: 0, encerrado: true };
    }

    const totalSeconds = Math.floor(diff / 1000);
    const dias = Math.floor(totalSeconds / 86400);
    const horas = Math.floor((totalSeconds % 86400) / 3600);
    const minutos = Math.floor((totalSeconds % 3600) / 60);
    const segundos = totalSeconds % 60;

    return { dias, horas, minutos, segundos, encerrado: false };
  };

  const [timeLeft, setTimeLeft] = useState<CountdownState>(compute);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(compute());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  return timeLeft;
}

/* ============================================================================
 * WRAPPER DE ANIMAÇÃO DE SURGIMENTO (SCROLL REVEAL)
 * Anima apenas opacity e transform (compositor-only), respeitando reduced motion.
 * ========================================================================== */
function RevealSection({
  children,
  id,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.section
      id={id}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.7,
        delay: prefersReducedMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ============================================================================
 * COMPONENTE: RASTRO DE GLITTER DOURADO NA ABERTURA DO ENVELOPE (CANVAS)
 * Dispara um rastro luminoso de micropartículas e estrelinhas douradas
 * acompanhando a cartinha saindo do envelope, dando zoom e virando a página.
 * ========================================================================== */
function GoldenGlitterTrailCanvas({
  origem,
  onFinalizar,
}: {
  origem: { x: number; y: number };
  onFinalizar: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onFinalizarRef = useRef(onFinalizar);
  onFinalizarRef.current = onFinalizar;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    interface ParticulaRastro {
      x: number;
      y: number;
      prevX: number;
      prevY: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      decay: number;
      twinkle: number;
      twinkleSpeed: number;
      cor: string;
      estrela: boolean;
      rotacao: number;
      velRotacao: number;
    }

    const paletaDourada = [
      '#fff8dc',
      '#fde79a',
      '#f5d576',
      '#e5bc52',
      '#d4af37',
      '#f7d2ce',
    ];

    const particulas: ParticulaRastro[] = [];

    const criarParticula = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      escala = 1
    ) => {
      const estrela = Math.random() < 0.24;
      particulas.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx,
        vy,
        size: (estrela ? 1.8 + Math.random() * 2.2 : 0.7 + Math.random() * 1.5) * escala,
        alpha: 0.78 + Math.random() * 0.22,
        decay: 0.009 + Math.random() * 0.011,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.14 + Math.random() * 0.2,
        cor: paletaDourada[Math.floor(Math.random() * paletaDourada.length)],
        estrela,
        rotacao: Math.random() * Math.PI,
        velRotacao: (Math.random() - 0.5) * 0.08,
      });
    };

    const ox = origem.x || width * 0.5;
    const oy = origem.y || height * 0.52;

    // Explosão inicial delicada saindo do selo e da abertura do envelope
    for (let i = 0; i < 42; i++) {
      const angulo = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
      const velocidade = 1.6 + Math.random() * 4.4;
      criarParticula(
        ox + (Math.random() - 0.5) * 90,
        oy + (Math.random() - 0.5) * 20,
        Math.cos(angulo) * velocidade,
        Math.sin(angulo) * velocidade - 0.8,
        1.05
      );
    }

    const inicio = performance.now();
    let frameId = 0;
    let finalizado = false;

    const desenharEstrela = (x: number, y: number, raio: number, rotacao: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotacao);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * raio * 2.1, Math.sin(a) * raio * 2.1);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, raio * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const animar = (agora: number) => {
      const decorrido = agora - inicio;
      ctx.clearRect(0, 0, width, height);

      // Fase 1 (0–920ms): rastro contínuo acompanhando a cartinha subindo do envelope
      if (decorrido < 920) {
        const progresso = decorrido / 920;
        const cardY = oy - progresso * Math.min(height * 0.24, 175);
        const larguraBorda = Math.min(width * 0.36, 145);

        for (let i = 0; i < 5; i++) {
          const lado = Math.random() < 0.5 ? -1 : 1;
          const px = ox + lado * (larguraBorda * (0.35 + Math.random() * 0.72));
          const py = cardY + (Math.random() - 0.5) * 34;
          const ondaX = Math.sin(progresso * Math.PI * 3 + i) * 1.4;
          criarParticula(
            px,
            py,
            lado * (0.7 + Math.random() * 1.6) + ondaX,
            -1.4 - Math.random() * 2.2,
            0.95
          );
        }
      } else if (decorrido < 1680) {
        // Fase 2 (920–1680ms): arco varrendo a tela durante o zoom e virada de página
        const progresso = (decorrido - 920) / 760;
        const varreduraX = width * (0.85 - progresso * 0.78);
        const varreduraY = height * (0.48 - Math.sin(progresso * Math.PI) * 0.16);

        for (let i = 0; i < 6; i++) {
          criarParticula(
            varreduraX + (Math.random() - 0.5) * 90,
            varreduraY + (Math.random() - 0.5) * Math.min(height * 0.42, 260),
            -1.2 - Math.random() * 2.5,
            (Math.random() - 0.5) * 2.2 - 0.4,
            1.1
          );
        }
      }

      for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= 0.982;
        p.vy = p.vy * 0.985 + 0.042;
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += p.twinkleSpeed;
        p.rotacao += p.velRotacao;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particulas.splice(i, 1);
          continue;
        }

        const cintilacao = 0.55 + 0.45 * Math.sin(p.twinkle);
        const opacidadeFinal = Math.max(0, Math.min(1, p.alpha * cintilacao));

        // Rastro suave dourado atrás da partícula
        ctx.strokeStyle = p.cor;
        ctx.fillStyle = p.cor;
        ctx.globalAlpha = opacidadeFinal * 0.42;
        ctx.lineWidth = Math.max(0.6, p.size * 0.55);
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Brilho principal da partícula
        ctx.globalAlpha = opacidadeFinal;
        ctx.shadowColor = '#f5d576';
        ctx.shadowBlur = p.estrela ? 9 : 5;

        if (p.estrela) {
          ctx.lineWidth = 0.85;
          desenharEstrela(p.x, p.y, p.size, p.rotacao);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;

      if (decorrido < 1700 || particulas.length > 0) {
        frameId = window.requestAnimationFrame(animar);
      } else if (!finalizado) {
        finalizado = true;
        onFinalizarRef.current();
      }
    };

    frameId = window.requestAnimationFrame(animar);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [origem.x, origem.y]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

/* ============================================================================
 * APLICAÇÃO PRINCIPAL — CONVITE INTERATIVO DANIELA 15 ANOS
 * ========================================================================== */
export default function App() {
  const prefersReducedMotion = useReducedMotion();

  // Controla as etapas da abertura: envelope fechado → cartinha saindo → zoom/virada → convite aberto
  const [faseAbertura, setFaseAbertura] = useState<'fechado' | 'saindo' | 'zoom' | 'aberto'>('fechado');
  const [rastroGlitterAtivo, setRastroGlitterAtivo] = useState(false);
  const [origemGlitter, setOrigemGlitter] = useState({ x: 0, y: 0 });
  const envelopeRef = useRef<HTMLDivElement | null>(null);
  const timersAberturaRef = useRef<number[]>([]);
  const conviteAberto = faseAbertura === 'aberto';

  // Estados dos modais interativos
  const [modalPresentesAberto, setModalPresentesAberto] = useState(false);
  const [modalRsvpAberto, setModalRsvpAberto] = useState(false);
  const [fotoAmpliada, setFotoAmpliada] = useState<{
    url: string;
    legenda: string;
    grayscale?: boolean;
  } | null>(null);

  // Estado do botão "Copiar Chave Pix"
  const [pixCopiado, setPixCopiado] = useState(false);

  // Estado do formulário RSVP integrado (usado quando linkGoogleForms está vazio)
  const [rsvpNome, setRsvpNome] = useState('');
  const [rsvpTelefone, setRsvpTelefone] = useState('');
  const [rsvpAcompanhantes, setRsvpAcompanhantes] = useState('0');
  const [rsvpNomesAcompanhantes, setRsvpNomesAcompanhantes] = useState<string[]>([]);
  const [rsvpVaiComparecer, setRsvpVaiComparecer] = useState<'sim' | 'nao'>('sim');
  const [rsvpMensagem, setRsvpMensagem] = useState('');
  const [rsvpEnviando, setRsvpEnviando] = useState(false);
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);
  const [rsvpJaConfirmado, setRsvpJaConfirmado] = useState<string | null>(null);
  const [rsvpErro, setRsvpErro] = useState('');

  const contagem = useCountdown(CONFIGURACAO_CONVITE.dataEventoISO);

  // Fecha modais ao pressionar ESC e bloqueia scroll do fundo quando aberto
  useEffect(() => {
    const anyModalOpen = modalPresentesAberto || modalRsvpAberto || Boolean(fotoAmpliada);
    document.body.style.overflow = anyModalOpen ? 'hidden' : '';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalPresentesAberto(false);
        setModalRsvpAberto(false);
        setFotoAmpliada(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalPresentesAberto, modalRsvpAberto, fotoAmpliada]);

  useEffect(() => {
    return () => {
      timersAberturaRef.current.forEach((id) => window.clearTimeout(id));
      timersAberturaRef.current = [];
    };
  }, []);

  const handleAbrirConvite = () => {
    if (faseAbertura !== 'fechado') {
      return;
    }

    if (prefersReducedMotion) {
      setFaseAbertura('aberto');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const rect = envelopeRef.current?.getBoundingClientRect();
    if (rect) {
      setOrigemGlitter({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height * 0.45,
      });
    } else {
      setOrigemGlitter({
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.5,
      });
    }

    setRastroGlitterAtivo(true);
    setFaseAbertura('saindo');

    const tZoom = window.setTimeout(() => {
      setFaseAbertura('zoom');
    }, 860);

    const tAberto = window.setTimeout(() => {
      setFaseAbertura('aberto');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 1640);

    timersAberturaRef.current = [tZoom, tAberto];
  };

  const handleCopiarPix = async () => {
    try {
      await navigator.clipboard.writeText(CONFIGURACAO_CONVITE.presentes.chavePix);
      setPixCopiado(true);
      window.setTimeout(() => setPixCopiado(false), 3200);
    } catch {
      // Fallback seguro caso o navegador bloqueie clipboard em iframe restrito
      const textarea = document.createElement('textarea');
      textarea.value = CONFIGURACAO_CONVITE.presentes.chavePix;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setPixCopiado(true);
      window.setTimeout(() => setPixCopiado(false), 3200);
    }
  };

  const handleMudarAcompanhantes = (valor: string) => {
    const quantidade = Math.max(0, Number.parseInt(valor, 10) || 0);
    setRsvpAcompanhantes(valor);
    setRsvpNomesAcompanhantes((anteriores) =>
      Array.from({ length: quantidade }, (_, indice) => anteriores[indice] ?? '')
    );
    setRsvpErro('');
  };

  const handleMudarNomeAcompanhante = (indice: number, nome: string) => {
    setRsvpNomesAcompanhantes((anteriores) =>
      anteriores.map((item, idx) => (idx === indice ? nome : item))
    );
  };

  const handleEnviarRsvp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rsvpEnviando) {
      return;
    }

    const nomeLimpo = rsvpNome.trim();
    if (!nomeLimpo) {
      setRsvpErro('Por favor, informe seu nome completo para confirmar.');
      return;
    }

    const digitosTelefone = rsvpTelefone.replace(/\D/g, '');
    const digitosSemDdi =
      digitosTelefone.startsWith('55') && digitosTelefone.length >= 12
        ? digitosTelefone.slice(2)
        : digitosTelefone;
    if (digitosSemDdi.length < 10 || digitosSemDdi.length > 11) {
      setRsvpErro('Por favor, informe seu telefone com DDD (ex: 11 99999-9999).');
      return;
    }

    const acompanhantesLimpos =
      rsvpVaiComparecer === 'sim'
        ? rsvpNomesAcompanhantes.map((nomeAcompanhante) => nomeAcompanhante.trim())
        : [];

    if (
      rsvpVaiComparecer === 'sim' &&
      acompanhantesLimpos.some((nomeAcompanhante) => !nomeAcompanhante)
    ) {
      setRsvpErro('Por favor, informe o nome completo de cada acompanhante.');
      return;
    }

    setRsvpErro('');
    setRsvpJaConfirmado(null);
    setRsvpEnviando(true);

    try {
      const resposta = await fetch('/api/confirmar-presenca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nomeLimpo,
          telefone: rsvpTelefone.trim(),
          vaiComparecer: rsvpVaiComparecer,
          acompanhantes: acompanhantesLimpos,
          mensagem: rsvpMensagem.trim(),
        }),
      });

      const resultado = (await resposta.json().catch(() => ({}))) as {
        ok?: boolean;
        codigo?: string;
        erro?: string;
      };

      if (resposta.status === 409 || resultado.codigo === 'TELEFONE_JA_CONFIRMADO') {
        setRsvpJaConfirmado(
          resultado.erro ||
            'Este número de telefone já confirmou presença! Não é necessário enviar novamente.'
        );
        return;
      }

      if (!resposta.ok || !resultado.ok) {
        setRsvpErro(
          resultado.erro ||
            'Não foi possível registrar sua confirmação agora. Tente novamente.'
        );
        return;
      }

      const textoConfirmacao =
        rsvpVaiComparecer === 'sim'
          ? `Presença confirmada, ${nomeLimpo}! Seu nome já foi registrado na lista de convidados.`
          : `Resposta registrada, ${nomeLimpo}! Obrigado por nos avisar.`;

      setModalRsvpAberto(false);
      setRsvpNome('');
      setRsvpTelefone('');
      setRsvpAcompanhantes('0');
      setRsvpNomesAcompanhantes([]);
      setRsvpVaiComparecer('sim');
      setRsvpMensagem('');
      setRsvpJaConfirmado(null);
      setRsvpToast(textoConfirmacao);
      window.setTimeout(() => setRsvpToast(null), 6500);
    } catch {
      setRsvpErro(
        'Não foi possível conectar ao servidor para enviar a confirmação. Tente novamente.'
      );
    } finally {
      setRsvpEnviando(false);
    }
  };

  const whatsappMaeUrl = `https://wa.me/${CONFIGURACAO_CONVITE.contatoMae.numeroWhatsApp}?text=${encodeURIComponent(
    CONFIGURACAO_CONVITE.contatoMae.mensagemPadrao
  )}`;

  const formatTwoDigits = (value: number) => String(value).padStart(2, '0');

  return (
    <div className="relative min-h-[100dvh] bg-[#0a0a0a] text-[#f6f2ef]">
      {/* Fundo preto profundo com cascata de glitter dourado fino e delicado */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0a0a]"
      >
        {/* Cascata superior em escala fina com respiração luminosa suave */}
        <div className="bg-glitter-fine-top mask-fade-bottom animate-glitter-breathe-top absolute inset-x-0 -top-2 h-[45vh] brightness-105 saturate-115" />

        {/* Cascata inferior em escala fina subindo suavemente da base */}
        <div className="bg-glitter-fine-bottom mask-fade-top animate-glitter-breathe-bottom absolute inset-x-0 -bottom-2 h-[37vh] brightness-105 saturate-115" />

        {/* Brilho ambiente dourado suave com flutuação orgânica */}
        <div className="animate-ambient-gold-drift absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(244,196,68,0.09)_0%,transparent_48%),radial-gradient(ellipse_at_bottom,rgba(218,165,32,0.08)_0%,transparent_44%)]" />
      </div>

      {/* Camada de micropontos finos de glitter dourado cintilando suavemente */}
      <GoldGlitterCanvas />

      {/* Rastro cinematográfico de glitter dourado durante a abertura do envelope */}
      {rastroGlitterAtivo && !prefersReducedMotion && (
        <GoldenGlitterTrailCanvas
          origem={origemGlitter}
          onFinalizar={() => setRastroGlitterAtivo(false)}
        />
      )}

      {/* ====================================================================
       * TELA 1: CAPA DE CONVITE FECHADO — ENVELOPE CLICÁVEL COM SELO DE CERA
       * Ao tocar, a cartinha desliza de dentro do envelope, dá zoom e vira
       * suavemente para a próxima página soltando um rastro de glitter dourado.
       * ================================================================== */}
      <AnimatePresence mode="wait">
        {!conviteAberto && (
          <motion.main
            key="capa-convite"
            initial={{ opacity: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0 }
            }
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="perspective-stage relative z-20 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 py-10 text-center sm:px-8"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="flex w-full max-w-[460px] flex-col items-center"
            >
              {/* Título superior em destaque máximo (Daniela / 15 ANOS) */}
              <motion.div
                animate={
                  faseAbertura === 'fechado'
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: -22, scale: 0.96 }
                }
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center px-10 py-4"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-10 -inset-y-5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(5,4,4,0.92)_0%,rgba(5,4,4,0.68)_52%,transparent_78%)]"
                />
                <h1 className="font-serif-luxury text-rose-gold-metallic relative z-10 text-[clamp(3.35rem,13.5vw,5rem)] leading-[1.02] font-semibold italic text-balance">
                  {CONFIGURACAO_CONVITE.nomeAniversariante}
                </h1>
                <p className="text-15-anos-highlight relative z-10 mt-2.5 text-2xl font-semibold tracking-[0.36em] sm:text-[30px]">
                  15 ANOS
                </p>
              </motion.div>

              {/* Envelope fechado realista + cartinha que sai de dentro, dá zoom e vira a página */}
              <div
                ref={envelopeRef}
                className="perspective-stage relative mt-7 w-full max-w-[345px] sm:mt-8 sm:max-w-[420px]"
              >
                {/* Cartinha de luxo emergindo de dentro do envelope */}
                <motion.div
                  aria-hidden="true"
                  initial={{ y: '34%', scale: 0.78, opacity: 0, rotateY: 0 }}
                  animate={
                    faseAbertura === 'fechado'
                      ? { y: '34%', scale: 0.78, opacity: 0, rotateY: 0 }
                      : faseAbertura === 'saindo'
                        ? { y: '-44%', scale: 1.02, opacity: 1, rotateY: 0 }
                        : {
                            y: '-8%',
                            scale: 2.55,
                            opacity: [1, 1, 0],
                            rotateY: -26,
                          }
                  }
                  transition={
                    faseAbertura === 'saindo'
                      ? { duration: 0.84, delay: 0.08, ease: [0.16, 1, 0.3, 1] }
                      : { duration: 0.82, ease: [0.22, 1, 0.36, 1] }
                  }
                  className={`pointer-events-none absolute inset-x-[9%] top-[6%] mx-auto aspect-[0.76/1] rounded-xl border border-[#f5d576]/70 bg-[linear-gradient(165deg,#1d1717_0%,#110d0d_52%,#191312_100%)] p-3.5 shadow-[0_24px_65px_-12px_rgba(0,0,0,0.95),0_0_45px_-8px_rgba(245,213,118,0.45)] ${
                    faseAbertura === 'zoom' ? 'z-40' : 'z-20'
                  }`}
                >
                  {/* Moldura interna fina em dourado metálico */}
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-[#e0bfb8]/45 bg-[radial-gradient(circle_at_top,rgba(245,213,118,0.12)_0%,transparent_58%)] px-4 py-5 text-center">
                    <span className="text-[9px] font-medium tracking-[0.34em] text-[#f5d576]/90 uppercase">
                      Convite Especial
                    </span>
                    <span
                      aria-hidden="true"
                      className="my-2.5 h-px w-12 bg-gradient-to-r from-transparent via-[#f5d576]/75 to-transparent"
                    />
                    <span className="font-serif-luxury text-rose-gold-metallic text-3xl font-semibold italic sm:text-4xl">
                      {CONFIGURACAO_CONVITE.nomeAniversariante}
                    </span>
                    <span className="mt-1.5 text-xs font-semibold tracking-[0.36em] text-[#fff2e6]">
                      15 ANOS
                    </span>
                    <span
                      aria-hidden="true"
                      className="my-3 h-px w-10 bg-gradient-to-r from-transparent via-[#f4c2c2]/65 to-transparent"
                    />
                    <span className="font-serif-luxury text-[11px] italic tracking-[0.16em] text-[#e7d4c9]">
                      20 · Fevereiro · 2027
                    </span>
                  </div>
                </motion.div>

                {/* Corpo do envelope (camada de trás z-10) */}
                <motion.div
                  animate={
                    faseAbertura === 'fechado'
                      ? { y: 0, scale: 1, opacity: 1 }
                      : faseAbertura === 'saindo'
                        ? { y: 26, scale: 0.97, opacity: 1 }
                        : { y: 110, scale: 0.88, opacity: 0 }
                  }
                  transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10"
                >
                  <button
                    type="button"
                    onClick={handleAbrirConvite}
                    disabled={faseAbertura !== 'fechado'}
                    aria-label="Toque no envelope para abrir o convite de 15 anos da Daniela"
                    className="group focus-rose relative block aspect-[1.32/1] w-full cursor-pointer overflow-hidden rounded-lg border border-[#e5c158]/35 bg-[#121111] shadow-[0_28px_70px_-14px_rgba(0,0,0,0.96),0_0_55px_-18px_rgba(229,193,88,0.42)] transition-transform duration-300 ease-out hover:scale-[1.02] active:scale-[0.985] disabled:cursor-default disabled:hover:scale-100"
                  >
                    <img
                      src={CONFIGURACAO_CONVITE.imagemEnvelopeCapa}
                      alt="Envelope fechado de luxo com selo de cera rosé gold gravado com a inicial D"
                      referrerPolicy="no-referrer"
                      className="h-full w-full scale-[1.61] object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.64]"
                    />

                    {/* Lampejo dourado na abertura do envelope ao clicar */}
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={
                        faseAbertura === 'saindo'
                          ? { opacity: [0, 0.95, 0], scale: [0.6, 1.35, 1.7] }
                          : { opacity: 0, scale: 0.6 }
                      }
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="pointer-events-none absolute top-[45%] left-1/2 h-24 w-4/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,244,200,0.85)_0%,rgba(245,213,118,0.45)_42%,transparent_75%)] blur-md"
                    />

                    {/* Brilho pulsante delicado exatamente sobre o selo de cera "D" */}
                    {faseAbertura === 'fechado' && (
                      <span
                        aria-hidden="true"
                        className="animate-cover-pulse pointer-events-none absolute top-[62%] left-1/2 aspect-square w-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f5d576]/65 shadow-[0_0_24px_rgba(244,194,194,0.45)]"
                      />
                    )}
                  </button>
                </motion.div>

                {/* Camada frontal em V do bolso do envelope (z-30, acima da cartinha z-20 enquanto ela sai) */}
                {faseAbertura !== 'fechado' && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ y: 0, scale: 1, opacity: 1 }}
                    animate={
                      faseAbertura === 'saindo'
                        ? { y: 26, scale: 0.97, opacity: 1 }
                        : { y: 110, scale: 0.88, opacity: 0 }
                    }
                    transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                    className="envelope-pocket-front pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-lg"
                  >
                    <img
                      src={CONFIGURACAO_CONVITE.imagemEnvelopeCapa}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full scale-[1.61] object-cover object-center"
                    />
                  </motion.div>
                )}
              </div>

              {/* Seta desenhada à mão curvada apontando direto para o selo + texto clicável */}
              <motion.div
                animate={
                  faseAbertura === 'fechado'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 18 }
                }
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 -mt-14 flex flex-col items-center sm:-mt-16"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 150 130"
                  fill="none"
                  className="pointer-events-none -ml-24 h-[108px] w-[124px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:-ml-28 sm:h-[122px] sm:w-[140px]"
                >
                  <path
                    d="M 86 122 C 44 126, 20 104, 30 82 C 40 60, 72 74, 56 92 C 40 108, 12 82, 22 46 C 30 22, 54 12, 82 8"
                    stroke="url(#arrowRoseGold)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 70 3 L 84 8 L 74 19"
                    stroke="url(#arrowRoseGold)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <defs>
                    <linearGradient id="arrowRoseGold" x1="18" y1="124" x2="86" y2="6" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#e0bfb8" />
                      <stop offset="0.52" stopColor="#f4c2c2" />
                      <stop offset="1" stopColor="#f5d576" />
                    </linearGradient>
                  </defs>
                </svg>

                <button
                  type="button"
                  onClick={handleAbrirConvite}
                  disabled={faseAbertura !== 'fechado'}
                  className="font-serif-luxury text-legibility focus-rose -mt-7 ml-14 inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full px-5 py-2 text-lg tracking-wide text-[#f9efe8] transition-colors hover:text-[#f4c2c2] sm:-mt-8 sm:ml-16 sm:text-xl whitespace-nowrap"
                >
                  Toque para abrir o convite
                </button>
              </motion.div>

              <motion.p
                animate={
                  faseAbertura === 'fechado'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="text-legibility mt-3 text-xs tracking-[0.22em] text-[#e7d6c6]/90"
              >
                {CONFIGURACAO_CONVITE.subtituloCapa}
              </motion.p>
            </motion.div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* ====================================================================
       * TELA 2: CONTEÚDO COMPLETO DO CONVITE (REVELADO APÓS ABRIR A CAPA)
       * ================================================================== */}
      {conviteAberto && (
        <motion.div
          key="conteudo-convite"
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.96, y: 14 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex min-h-[100dvh] flex-col"
        >
          {/* Barra superior minimalista (3 zonas no desktop, compacta no mobile) */}
          <header className="sticky top-0 z-30 border-b border-[#e0bfb8]/18 bg-[#0a0a0a]/62 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-8 px-5 sm:px-8">
              <a
                href="#inicio"
                className="font-serif-luxury text-rose-gold-metallic shrink-0 text-lg italic tracking-wide whitespace-nowrap focus-rose rounded"
              >
                Daniela · XV
              </a>

              <nav
                aria-label="Seções do convite"
                className="hidden items-center gap-6 text-xs font-medium tracking-wider text-[#cfc6c2] md:flex"
              >
                <a
                  href="#detalhes"
                  className="shrink-0 whitespace-nowrap transition-colors hover:text-[#f4c2c2] focus-rose rounded py-1"
                >
                  Detalhes
                </a>
                <a
                  href="#momentos"
                  className="shrink-0 whitespace-nowrap transition-colors hover:text-[#f4c2c2] focus-rose rounded py-1"
                >
                  Momentos
                </a>
                <a
                  href="#presentes"
                  className="shrink-0 whitespace-nowrap transition-colors hover:text-[#f4c2c2] focus-rose rounded py-1"
                >
                  Presentes
                </a>
                <a
                  href="#dress-code"
                  className="shrink-0 whitespace-nowrap transition-colors hover:text-[#f4c2c2] focus-rose rounded py-1"
                >
                  Dress Code
                </a>
              </nav>

              <div className="flex shrink-0 items-center">
                {CONFIGURACAO_CONVITE.linkGoogleForms ? (
                  <a
                    href={CONFIGURACAO_CONVITE.linkGoogleForms}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-rose-gold-outline focus-rose inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap"
                  >
                    Confirmar Presença
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRsvpErro('');
                      setRsvpJaConfirmado(null);
                      setModalRsvpAberto(true);
                    }}
                    className="btn-rose-gold-outline focus-rose inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap"
                  >
                    Confirmar Presença
                  </button>
                )}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-20 sm:px-8">
            {/* ----------------------------------------------------------------
             * 1. CABEÇALHO & 2. MENSAGEM DE CONVITE
             * -------------------------------------------------------------- */}
            <section
              id="inicio"
              className="mx-auto flex max-w-3xl flex-col items-center pt-14 pb-12 text-center sm:pt-20 sm:pb-16"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#e5c158]/55 bg-[#0a0a0a]/70 shadow-[0_0_24px_-6px_rgba(212,175,55,0.5)]">
                <span className="font-serif-luxury text-rose-gold-metallic text-xl italic">
                  XV
                </span>
              </div>

              <div className="relative flex flex-col items-center px-8 py-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-10 -inset-y-5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(5,4,4,0.9)_0%,rgba(5,4,4,0.64)_54%,transparent_80%)]"
                />
                <h1 className="font-serif-luxury text-rose-gold-metallic relative z-10 text-[clamp(2.55rem,7.5vw,4.5rem)] leading-[1.12] font-semibold text-balance">
                  {CONFIGURACAO_CONVITE.tituloCompleto}
                </h1>

                <p className="text-15-anos-highlight relative z-10 mt-3.5 text-xs font-medium tracking-[0.26em] sm:text-sm">
                  São Paulo · 20 de Fevereiro de 2027
                </p>
              </div>

              <OrnamentalDivider className="my-8 sm:my-10" />

              {/* Mensagem de Convite — fora da caixa, em letra fina cursiva escrita à mão */}
              <p className="font-handwritten text-legibility mx-auto max-w-[340px] px-1 text-[40px] leading-[1.32] font-normal text-[#fff8f3] sm:max-w-[540px] sm:px-4 sm:text-[48px] sm:leading-[1.35]">
                {CONFIGURACAO_CONVITE.mensagemConvite}
              </p>
            </section>

            {/* ----------------------------------------------------------------
             * 3. DATA E HORÁRIO & 4. CONTAGEM REGRESSIVA (ESTILO EDITORIAL DA REFERÊNCIA)
             * -------------------------------------------------------------- */}
            <RevealSection
              id="detalhes"
              className="mx-auto max-w-3xl border-t border-[#e0bfb8]/15 py-16 text-center sm:py-20"
            >
              {/* Bloco de Data: Sábado | 20 (com FEVEREIRO curvado abaixo) | 2027 */}
              <div
                aria-label={`${CONFIGURACAO_CONVITE.dataFormatada}, ${CONFIGURACAO_CONVITE.horarioFormatado}`}
                className="mx-auto flex w-full max-w-[420px] items-start justify-center gap-2 sm:max-w-[520px] sm:gap-5"
              >
                {/* Coluna Esquerda: Sábado entre duas linhas finas */}
                <div className="flex flex-1 flex-col items-center pt-2.5 sm:pt-3.5">
                  <span
                    aria-hidden="true"
                    className="h-px w-full bg-gradient-to-r from-[#e0bfb8]/60 via-[#f5d576]/85 to-[#f4c2c2]/90"
                  />
                  <span className="font-serif-luxury text-legibility py-2.5 text-[23px] leading-none font-normal tracking-wide text-[#fff7f2] sm:py-3.5 sm:text-[32px]">
                    Sábado
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-full bg-gradient-to-r from-[#e0bfb8]/60 via-[#f5d576]/85 to-[#f4c2c2]/90"
                  />
                </div>

                {/* Coluna Central: Dia 20 em destaque + FEVEREIRO curvado em arco */}
                <div className="-mt-2.5 flex shrink-0 flex-col items-center sm:-mt-3.5">
                  <span className="font-serif-luxury text-rose-gold-metallic text-[62px] leading-[0.88] font-normal tabular-nums sm:text-[82px]">
                    20
                  </span>

                  <svg
                    viewBox="0 0 180 54"
                    aria-hidden="true"
                    className="-mt-1 h-[38px] w-[134px] overflow-visible drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:h-[46px] sm:w-[164px]"
                  >
                    <defs>
                      <path id="mesArcoCurvo" d="M 14 10 Q 90 52 166 10" fill="none" />
                    </defs>
                    <text
                      fill="#f9e9df"
                      fontSize="14.5"
                      letterSpacing="3.4"
                      fontFamily="'Playfair Display', Georgia, serif"
                      fontWeight="500"
                    >
                      <textPath href="#mesArcoCurvo" startOffset="50%" textAnchor="middle">
                        FEVEREIRO
                      </textPath>
                    </text>
                  </svg>
                </div>

                {/* Coluna Direita: 2027 entre duas linhas finas */}
                <div className="flex flex-1 flex-col items-center pt-2.5 sm:pt-3.5">
                  <span
                    aria-hidden="true"
                    className="h-px w-full bg-gradient-to-l from-[#e0bfb8]/60 via-[#f5d576]/85 to-[#f4c2c2]/90"
                  />
                  <span className="font-serif-luxury text-legibility py-2.5 text-[23px] leading-none font-normal tracking-[0.06em] text-[#fff7f2] tabular-nums sm:py-3.5 sm:text-[32px]">
                    2027
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-full bg-gradient-to-l from-[#e0bfb8]/60 via-[#f5d576]/85 to-[#f4c2c2]/90"
                  />
                </div>
              </div>

              {/* Horário logo abaixo da data */}
              <p className="text-legibility mt-4 text-sm font-normal tracking-[0.2em] text-[#f4e2d7] sm:mt-5 sm:text-[15px]">
                {CONFIGURACAO_CONVITE.horarioFormatado}
              </p>

              {/* Contagem Regressiva em Tempo Real: "Faltam ..." + DD:HH:MM:SS */}
              <div className="mt-14 sm:mt-16">
                <p className="font-handwritten text-legibility text-[46px] leading-none font-normal text-[#fff8f3] sm:text-[56px]">
                  Faltam ...
                </p>

                {contagem.encerrado ? (
                  <p className="font-serif-luxury text-rose-gold-metallic mt-5 text-2xl italic sm:text-3xl">
                    A grande noite chegou! Esperamos por você.
                  </p>
                ) : (
                  <div
                    role="timer"
                    aria-live="off"
                    aria-label="Contagem regressiva até 20 de Fevereiro de 2027 às 19 horas"
                    className="mt-4 inline-flex items-start justify-center gap-0.5 sm:mt-5 sm:gap-1.5"
                  >
                    {[
                      { valor: formatTwoDigits(contagem.dias), label: 'Dias' },
                      { valor: formatTwoDigits(contagem.horas), label: 'Horas' },
                      { valor: formatTwoDigits(contagem.minutos), label: 'Min' },
                      { valor: formatTwoDigits(contagem.segundos), label: 'Seg' },
                    ].map((item, index) => (
                      <React.Fragment key={item.label}>
                        <div className="flex min-w-[60px] flex-col items-center sm:min-w-[94px]">
                          <span className="font-serif-luxury text-rose-gold-metallic text-[clamp(2.25rem,11vw,4.35rem)] leading-none font-semibold italic tabular-nums">
                            {item.valor}
                          </span>
                          <span className="font-serif-luxury text-legibility mt-2.5 text-sm italic tracking-wide text-[#f2ded4] sm:mt-3 sm:text-base">
                            {item.label}
                          </span>
                        </div>
                        {index < 3 && (
                          <span
                            aria-hidden="true"
                            className="font-serif-luxury text-rose-gold-metallic px-0.5 text-[clamp(2rem,9.5vw,3.9rem)] leading-none font-semibold italic sm:px-1"
                          >
                            :
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </RevealSection>

            {/* ----------------------------------------------------------------
             * 5. LOCALIZAÇÃO (ESTILO DA REFERÊNCIA: FESTA + BOTÃO CURSIVO + SETA)
             * -------------------------------------------------------------- */}
            <RevealSection
              id="localizacao"
              className="mx-auto max-w-3xl border-t border-[#e0bfb8]/15 py-16 text-center sm:py-20"
            >
              <h2 className="font-handwritten text-rose-gold-metallic text-[56px] leading-none font-normal sm:text-[68px]">
                Festa
              </h2>

              <p className="font-handwritten text-legibility mt-5 text-[42px] leading-[1.2] font-normal text-[#fff8f3] sm:text-[52px]">
                {CONFIGURACAO_CONVITE.localNome}
              </p>
              <p className="text-legibility mx-auto mt-2 max-w-md text-xs leading-relaxed tracking-[0.14em] text-[#e7d4c9] sm:text-sm">
                {CONFIGURACAO_CONVITE.localEndereco}
              </p>
              <p className="font-handwritten text-legibility mt-3 text-[40px] leading-none font-normal text-[#f5dfb3] sm:text-[48px]">
                18:30 às 01:00
              </p>

              {/* Botão pill grande com "Localização" em letra cursiva + seta curvada apontando para ele */}
              <div className="mt-8 flex flex-col items-center">
                <a
                  href={CONFIGURACAO_CONVITE.linkGoogleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Abrir localização do Buffet Mediterrâneo no Google Maps"
                  className="btn-rose-gold focus-rose relative z-10 inline-flex min-h-[62px] min-w-[238px] items-center justify-center rounded-full px-11 py-2.5 sm:min-h-[68px] sm:min-w-[270px] sm:px-14"
                >
                  <span className="font-handwritten text-[42px] leading-none font-bold tracking-normal text-[#140d0c] sm:text-[48px]">
                    Localização
                  </span>
                </a>

                {/* Legenda + seta delicada curvando para cima até o botão */}
                <div className="relative z-20 mt-2.5 flex items-start justify-center pl-4">
                  <span className="font-serif-luxury text-legibility pt-2 text-sm italic tracking-wide text-[#e9d9d0] sm:text-[15px]">
                    Toque para ver no Google Maps
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 46 58"
                    fill="none"
                    className="pointer-events-none -mt-7 ml-1 h-12 w-10 shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:-mt-8 sm:h-14 sm:w-11"
                  >
                    <path
                      d="M 5 52 C 30 44, 34 19, 12 8"
                      stroke="url(#setaLocalizacao)"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 21 5 L 11 7.5 L 15 16.5"
                      stroke="url(#setaLocalizacao)"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <defs>
                      <linearGradient id="setaLocalizacao" x1="5" y1="52" x2="14" y2="6" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#e0bfb8" />
                        <stop offset="0.55" stopColor="#f4c2c2" />
                        <stop offset="1" stopColor="#f5d576" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
            </RevealSection>

            {/* ----------------------------------------------------------------
             * 6. GALERIA DE FOTOS — SEÇÃO "MOMENTOS"
             * -------------------------------------------------------------- */}
            <RevealSection
              id="momentos"
              className="border-t border-[#e0bfb8]/15 py-14 text-center sm:py-18"
            >
              <p className="text-xs font-medium tracking-[0.24em] text-[#e0bfb8]">
                Galeria Especial
              </p>
              <h2 className="font-serif-luxury text-rose-gold-metallic mt-3 text-[clamp(1.75rem,4.5vw,2.5rem)] leading-tight text-balance">
                Momentos
              </h2>

              <div className="mx-auto mt-8 grid max-w-[350px] grid-cols-3 gap-2.5 sm:mt-9 sm:max-w-xl sm:gap-5">
                {CONFIGURACAO_CONVITE.fotosMomentos.map((foto) => (
                  <button
                    key={foto.id}
                    type="button"
                    onClick={() =>
                      setFotoAmpliada({
                        url: foto.url,
                        legenda: foto.legenda,
                        grayscale: false,
                      })
                    }
                    className="group focus-rose relative overflow-hidden rounded-xl border border-[#e0bfb8]/45 bg-[#121111] p-1 text-left shadow-[0_14px_30px_-14px_rgba(0,0,0,0.9),0_0_22px_-12px_rgba(224,191,184,0.28)] transition-transform duration-200 hover:-translate-y-1 cursor-pointer sm:rounded-2xl sm:p-1.5"
                    aria-label={`Ampliar foto: ${foto.legenda}`}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#0e0d0d] ring-1 ring-inset ring-[#f5d576]/20 sm:rounded-xl">
                      <LuxuryPhoto
                        src={foto.url}
                        alt={foto.alt}
                        fallbackTitle={foto.legenda}
                        className={`h-full w-full object-cover ${foto.objectPosition} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-lg bg-[radial-gradient(ellipse_at_top,rgba(245,213,118,0.08)_0%,transparent_55%)] sm:rounded-xl"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 via-black/40 to-transparent sm:h-18"
                      />
                      <span className="font-serif-luxury absolute inset-x-1.5 bottom-2 text-center text-[10px] leading-tight italic tracking-wide text-[#f6f2ef] sm:inset-x-2.5 sm:bottom-2.5 sm:text-xs">
                        {foto.legenda}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </RevealSection>

            {/* ----------------------------------------------------------------
             * 7. LISTA DE PRESENTES (ESTILO DA REFERÊNCIA: PRESENTE LINE-ART + CURSIVA)
             * -------------------------------------------------------------- */}
            <RevealSection
              id="presentes"
              className="mx-auto max-w-3xl border-t border-[#e0bfb8]/15 py-16 text-center sm:py-20"
            >
              {/* Ilustração minimalista de caixa de presente com estrelinhas + indicação "Clique aqui" */}
              <button
                type="button"
                onClick={() => setModalPresentesAberto(true)}
                aria-label="Clique aqui para abrir a lista de presentes e chave Pix"
                className="group focus-rose mx-auto inline-flex cursor-pointer flex-col items-center rounded-2xl p-2 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                <div className="relative flex flex-col items-center">
                  {/* Seta delicada desenhada à mão + rótulo "Clique aqui" apontando direto para o presente */}
                  <span className="pointer-events-none absolute -top-2 -right-14 flex flex-col items-center sm:-right-20">
                    <span className="font-serif-luxury text-legibility text-xs font-medium italic tracking-wide text-[#f5d576] sm:text-sm">
                      Clique aqui
                    </span>
                    <svg
                      viewBox="0 0 64 52"
                      fill="none"
                      aria-hidden="true"
                      className="-mt-0.5 -ml-5 h-10 w-12 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:h-11 sm:w-14"
                    >
                      <path
                        d="M 52 6 C 48 26, 32 38, 12 40"
                        stroke="url(#presenteSetaGrad)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 19 34 L 11 40 L 20 45"
                        stroke="url(#presenteSetaGrad)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <defs>
                        <linearGradient id="presenteSetaGrad" x1="52" y1="6" x2="11" y2="42" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#f5d576" />
                          <stop offset="1" stopColor="#f4c2c2" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </span>

                  <svg
                    viewBox="0 0 180 144"
                    fill="none"
                    aria-hidden="true"
                    className="h-[118px] w-[148px] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:h-[132px] sm:w-[166px]"
                  >
                    {/* Laço superior da caixa */}
                    <path
                      d="M 90 50 C 74 24, 54 27, 61 43 C 65 51, 79 51, 90 50 Z"
                      stroke="url(#presenteGrad)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 90 50 C 106 24, 126 27, 119 43 C 115 51, 101 51, 90 50 Z"
                      stroke="url(#presenteGrad)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Tampa da caixa */}
                    <rect
                      x="46"
                      y="50"
                      width="88"
                      height="20"
                      rx="2"
                      stroke="url(#presenteGrad)"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    {/* Corpo da caixa */}
                    <rect
                      x="54"
                      y="70"
                      width="72"
                      height="60"
                      rx="2"
                      stroke="url(#presenteGrad)"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    {/* Fita vertical central */}
                    <line
                      x1="82"
                      y1="50"
                      x2="82"
                      y2="130"
                      stroke="url(#presenteGrad)"
                      strokeWidth="2.6"
                    />
                    <line
                      x1="98"
                      y1="50"
                      x2="98"
                      y2="130"
                      stroke="url(#presenteGrad)"
                      strokeWidth="2.6"
                    />

                    {/* Estrelinha superior esquerda */}
                    <path
                      d="M 33 42 L 35 47 L 40 47.5 L 36 51 L 37.2 56 L 33 53.3 L 28.8 56 L 30 51 L 26 47.5 L 31 47 Z"
                      stroke="#f5d576"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Brilho 4 pontas inferior esquerdo */}
                    <path
                      d="M 31 85 Q 32.5 96 43 97.5 Q 32.5 99 31 110 Q 29.5 99 19 97.5 Q 29.5 96 31 85 Z"
                      stroke="#f4c2c2"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    {/* Estrelinha superior direita */}
                    <path
                      d="M 142 26 L 144.4 32.2 L 151 32.8 L 146 37.2 L 147.5 43.6 L 142 40.2 L 136.5 43.6 L 138 37.2 L 133 32.8 L 139.6 32.2 Z"
                      stroke="#f5d576"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    {/* Brilho 4 pontas inferior direito */}
                    <path
                      d="M 148 84 Q 149.2 92 157 93.2 Q 149.2 94.4 148 102.5 Q 146.8 94.4 139 93.2 Q 146.8 92 148 84 Z"
                      stroke="#f4c2c2"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />

                    <defs>
                      <linearGradient id="presenteGrad" x1="46" y1="24" x2="134" y2="130" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#fff1ea" />
                        <stop offset="0.45" stopColor="#f4c2c2" />
                        <stop offset="1" stopColor="#f5d576" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                <h2 className="font-handwritten text-rose-gold-metallic mt-2 text-[50px] leading-[1.1] font-normal sm:text-[60px]">
                  Lista de Presentes
                </h2>

                <p className="font-handwritten text-legibility mx-auto mt-3 max-w-[340px] text-[34px] leading-[1.32] font-normal text-[#fff6f0] sm:max-w-[520px] sm:text-[42px]">
                  {CONFIGURACAO_CONVITE.presentes.textoIntroducao}
                </p>

                <span className="font-serif-luxury text-legibility mt-4 inline-block border-b border-[#f5d576]/55 pb-0.5 text-sm font-medium italic tracking-wide text-[#f7e2d6] transition-colors group-hover:border-[#f4c2c2] group-hover:text-[#f4c2c2] sm:text-[15px]">
                  Clique aqui para abrir a lista e a chave Pix
                </span>
              </button>
            </RevealSection>

            {/* ----------------------------------------------------------------
             * 8. DRESS CODE (ESTILO DA REFERÊNCIA: ILUSTRAÇÃO LINE-ART + CURSIVA)
             * -------------------------------------------------------------- */}
            <RevealSection
              id="dress-code"
              className="mx-auto max-w-3xl border-t border-[#e0bfb8]/15 py-16 text-center sm:py-20"
            >
              {/* Ilustração minimalista em traço fino (Vestido + Terno lado a lado) */}
              <div className="mx-auto flex justify-center">
                <svg
                  viewBox="0 0 280 185"
                  fill="none"
                  role="img"
                  aria-label="Ilustração de traje Esporte Fino feminino e masculino"
                  className="h-[156px] w-[236px] drop-shadow-[0_4px_16px_rgba(0,0,0,0.92)] sm:h-[180px] sm:w-[272px]"
                >
                  <defs>
                    <linearGradient id="dressCodeGrad" x1="20" y1="14" x2="260" y2="176" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#fff3ec" />
                      <stop offset="0.45" stopColor="#f4c2c2" />
                      <stop offset="1" stopColor="#f5d576" />
                    </linearGradient>
                  </defs>

                  {/* ================= VESTIDO FEMININO (ESQUERDA) ================= */}
                  <g stroke="url(#dressCodeGrad)" strokeLinecap="round" strokeLinejoin="round">
                    {/* Alças e decote V transpassado */}
                    <path
                      d="M 55 18 L 62 18 L 76 50 L 90 18 L 97 18 L 101 40 C 101 49, 98 58, 95 66 L 57 66 C 54 58, 51 49, 51 40 Z"
                      strokeWidth="1.8"
                    />
                    {/* Linha do transpassado e pregas delicadas no busto */}
                    <path d="M 60 22 C 65 40, 77 54, 95 62" strokeWidth="1.35" />
                    <path d="M 55 37 C 64 47, 77 56, 94 64" strokeWidth="1" opacity="0.8" />
                    <path d="M 54 49 C 65 55, 76 60, 91 65" strokeWidth="1" opacity="0.75" />
                    <path d="M 92 22 C 88 34, 83 44, 76 50" strokeWidth="1.25" />

                    {/* Faixa da cintura */}
                    <rect x="57" y="66" width="38" height="7" rx="1.5" strokeWidth="1.7" />

                    {/* Saia rodada evasê com barra ondulada */}
                    <path
                      d="M 57 73 C 42 104, 30 134, 24 160 C 31 164, 38 164, 45 160 C 52 167, 63 168, 76 164 C 89 168, 100 167, 107 160 C 114 164, 121 164, 128 160 C 122 134, 110 104, 95 73"
                      strokeWidth="1.85"
                    />
                    {/* Pregas verticais sutis na saia */}
                    <path d="M 61 74 C 52 106, 44 134, 38 161" strokeWidth="1.05" opacity="0.75" />
                    <path d="M 67 74 C 61 108, 56 136, 51 163" strokeWidth="1.05" opacity="0.65" />
                    <path d="M 85 74 C 91 108, 96 136, 101 163" strokeWidth="1.05" opacity="0.65" />
                    <path d="M 91 74 C 100 106, 108 134, 114 161" strokeWidth="1.05" opacity="0.75" />
                  </g>

                  {/* ================= TERNO MASCULINO (DIREITA) ================= */}
                  <g stroke="url(#dressCodeGrad)" strokeLinecap="round" strokeLinejoin="round">
                    {/* Colarinho da camisa */}
                    <path d="M 192 16 Q 204 12 216 16 L 219 25 L 204 33 L 189 25 Z" strokeWidth="1.65" />
                    <path d="M 191 19 L 204 29 L 217 19" strokeWidth="1.2" />

                    {/* Gravata fina */}
                    <path d="M 201 28 L 207 28 L 206 34 L 202 34 Z" strokeWidth="1.3" />
                    <path d="M 202 34 L 206 34 L 209 64 L 204 71 L 199 64 Z" strokeWidth="1.4" />

                    {/* Ombros, mangas e contorno externo do blazer */}
                    <path
                      d="M 189 22 L 166 30 C 161 32, 159 38, 158 45 L 152 119 L 166 121 L 173 60 L 170 128 C 170 132, 174 135, 180 135 L 198 135 L 204 123 L 210 135 L 228 135 C 234 135, 238 132, 238 128 L 235 60 L 242 121 L 256 119 L 250 45 C 249 38, 247 32, 242 30 L 219 22"
                      strokeWidth="1.85"
                    />

                    {/* Lapelas estruturadas do blazer */}
                    <path d="M 189 22 L 182 40 L 188 45 L 183 51 L 204 78" strokeWidth="1.5" />
                    <path d="M 219 22 L 226 40 L 220 45 L 225 51 L 204 78" strokeWidth="1.5" />

                    {/* Abertura central e botões */}
                    <line x1="204" y1="78" x2="204" y2="123" strokeWidth="1.5" />
                    <circle cx="204" cy="88" r="1.8" fill="#f4c2c2" stroke="none" />
                    <circle cx="204" cy="102" r="1.8" fill="#f4c2c2" stroke="none" />

                    {/* Lenço de bolso superior direito */}
                    <path d="M 218 52 L 230 52 L 230 56 L 218 56 Z" strokeWidth="1.25" />
                    <path d="M 220 52 L 224 47 L 229 52" strokeWidth="1.15" />

                    {/* Bolsos laterais com lapela */}
                    <rect x="175" y="102" width="18" height="6" rx="1" strokeWidth="1.3" />
                    <rect x="215" y="102" width="18" height="6" rx="1" strokeWidth="1.3" />

                    {/* Punhos da camisa aparecendo nas mangas */}
                    <path d="M 153 119 L 153 124 L 165 125 L 165 121" strokeWidth="1.25" />
                    <path d="M 255 119 L 255 124 L 243 125 L 243 121" strokeWidth="1.25" />

                    {/* Calça social abaixo do blazer */}
                    <path d="M 176 135 L 173 172" strokeWidth="1.75" />
                    <path d="M 232 135 L 235 172" strokeWidth="1.75" />
                    <path d="M 204 142 L 200 172" strokeWidth="1.55" />
                    <path d="M 204 142 L 208 172" strokeWidth="1.55" />
                    {/* Vincos sociais sutis */}
                    <path d="M 188 139 L 186 170" strokeWidth="0.95" opacity="0.65" />
                    <path d="M 220 139 L 222 170" strokeWidth="0.95" opacity="0.65" />
                  </g>
                </svg>
              </div>

              {/* Títulos e texto em letra cursiva no mesmo estilo do restante do convite */}
              <h2 className="font-handwritten text-rose-gold-metallic mt-2 text-[58px] leading-[1.05] font-normal sm:text-[70px]">
                Dress Code
              </h2>
              <p className="font-handwritten text-legibility mt-1 text-[46px] leading-[1.1] font-normal text-[#fff8f3] sm:text-[56px]">
                Esporte Fino
              </p>

              <p className="font-handwritten text-legibility mx-auto mt-4 max-w-[360px] text-[34px] leading-[1.32] font-normal text-[#fff6f0] sm:max-w-[540px] sm:text-[42px]">
                {CONFIGURACAO_CONVITE.dressCode.descricao}
              </p>
            </RevealSection>

            {/* ----------------------------------------------------------------
             * 9. CONFIRMAÇÃO DE PRESENÇA (RSVP)
             * -------------------------------------------------------------- */}
            <RevealSection
              id="rsvp"
              className="mx-auto max-w-3xl border-t border-[#e0bfb8]/15 py-16 text-center sm:py-20"
            >
              <p className="font-serif-luxury text-legibility text-sm italic tracking-[0.12em] text-[#e9d9d0] sm:text-[15px]">
                Sua presença é fundamental
              </p>
              <h2 className="font-handwritten text-rose-gold-metallic mt-2 text-[52px] leading-[1.08] font-normal sm:text-[64px]">
                Confirmação de Presença
              </h2>

              <p className="font-handwritten text-legibility mx-auto mt-3 max-w-[360px] text-[34px] leading-[1.32] font-normal text-[#fff6f0] sm:max-w-[540px] sm:text-[42px]">
                Para que cada detalhe seja preparado com todo carinho, pedimos que confirme sua presença abaixo.
              </p>

              <div className="mt-9 flex justify-center">
                {CONFIGURACAO_CONVITE.linkGoogleForms ? (
                  <a
                    href={CONFIGURACAO_CONVITE.linkGoogleForms}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-rose-gold focus-rose inline-flex min-h-[62px] min-w-[248px] items-center justify-center gap-2.5 rounded-full px-10 py-2.5 sm:min-h-[68px] sm:min-w-[280px] sm:px-12"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#140d0c]" strokeWidth={2} />
                    <span className="font-handwritten text-[40px] leading-none font-bold tracking-normal text-[#140d0c] sm:text-[46px]">
                      Confirmar Presença
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#140d0c]/80" strokeWidth={2} />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRsvpErro('');
                      setRsvpJaConfirmado(null);
                      setModalRsvpAberto(true);
                    }}
                    className="btn-rose-gold focus-rose inline-flex min-h-[62px] min-w-[248px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-10 py-2.5 sm:min-h-[68px] sm:min-w-[280px] sm:px-12"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#140d0c]" strokeWidth={2} />
                    <span className="font-handwritten text-[40px] leading-none font-bold tracking-normal text-[#140d0c] sm:text-[46px]">
                      Confirmar Presença
                    </span>
                  </button>
                )}
              </div>
            </RevealSection>
          </main>

          {/* ----------------------------------------------------------------
           * 10. RODAPÉ (CONTATO PARA PAIS — DIONE / WHATSAPP)
           * -------------------------------------------------------------- */}
          <footer className="relative z-10 border-t border-[#e5c158]/25 bg-[#0a0a0a]/32 px-5 py-14 text-center backdrop-blur-[2px] sm:px-8">
            <div className="mx-auto max-w-2xl">
              <p className="text-legibility text-sm leading-relaxed font-light text-[#ede5e1] sm:text-[15px]">
                {CONFIGURACAO_CONVITE.contatoMae.texto}
              </p>

              <p className="font-serif-luxury text-rose-gold-metallic mt-4 text-2xl italic sm:text-3xl">
                {CONFIGURACAO_CONVITE.contatoMae.nome}
              </p>

              <div className="mt-6 flex justify-center">
                <a
                  href={whatsappMaeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-rose-gold-outline focus-rose inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm font-medium whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#f4c2c2]" strokeWidth={1.75} />
                  <span className="tabular-nums">
                    WhatsApp {CONFIGURACAO_CONVITE.contatoMae.telefoneExibicao}
                  </span>
                </a>
              </div>

              <OrnamentalDivider className="my-10" />

              <p className="font-serif-luxury text-sm italic text-[#b9aba6]">
                Daniela · 15 Anos · 20 de Fevereiro de 2027
              </p>
            </div>
          </footer>
        </motion.div>
      )}

      {/* ====================================================================
       * MODAL 1: LISTA DE PRESENTES + ÁREA PARA COPIAR CHAVE PIX
       * ================================================================== */}
      <AnimatePresence>
        {modalPresentesAberto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-presentes-titulo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setModalPresentesAberto(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#e0bfb8]/35 bg-[#121111] p-6 shadow-2xl sm:rounded-3xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setModalPresentesAberto(false)}
                aria-label="Fechar lista de presentes"
                className="focus-rose absolute top-4 right-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#cfc6c2] transition-colors hover:bg-white/5 hover:text-[#f4c2c2]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="pr-10">
                <p className="text-xs font-medium tracking-[0.2em] text-[#e0bfb8]">
                  Com Carinho
                </p>
                <h3
                  id="modal-presentes-titulo"
                  className="font-serif-luxury text-rose-gold-metallic mt-1.5 text-2xl sm:text-3xl"
                >
                  Lista de Presentes
                </h3>
              </div>

              <p className="mt-4 text-sm leading-relaxed font-light text-[#dfd6d2]">
                {CONFIGURACAO_CONVITE.presentes.textoIntroducao}
              </p>

              {/* Área dedicada para copiar Chave Pix */}
              <div className="mt-6 rounded-2xl border border-[#e0bfb8]/35 bg-[#0b0a0a] p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium tracking-[0.16em] text-[#e0bfb8]">
                    Presentear via Pix
                  </span>
                  <span className="text-xs text-[#b7aaa5]">
                    {CONFIGURACAO_CONVITE.presentes.tipoChavePix}
                  </span>
                </div>

                <p className="mt-3 font-mono text-base font-medium tracking-wide text-[#f6f2ef] break-all tabular-nums">
                  {CONFIGURACAO_CONVITE.presentes.chavePixExibicao}
                </p>
                <p className="mt-1 text-xs text-[#b7aaa5]">
                  Titular: {CONFIGURACAO_CONVITE.presentes.titularPix}
                </p>
                <p className="mt-1.5 text-xs font-medium text-[#e0bfb8]">
                  Valor mínimo: {CONFIGURACAO_CONVITE.presentes.valorMinimoPix}
                </p>

                <button
                  type="button"
                  onClick={handleCopiarPix}
                  className="btn-rose-gold focus-rose mt-4 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  {pixCopiado ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.2} />
                      <span>Chave Pix copiada!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.8} />
                      <span>Copiar Chave Pix</span>
                    </>
                  )}
                </button>
              </div>

              {/* Sugestões curadas de presentes (3 seções) */}
              <div className="mt-6">
                <p className="mb-3 text-xs font-medium tracking-[0.18em] text-[#e0bfb8]">
                  Sugestões de Presentes
                </p>
                <ul className="divide-y divide-[#e0bfb8]/15 border-t border-b border-[#e0bfb8]/15">
                  {CONFIGURACAO_CONVITE.presentes.sugestoes.map((secao) => (
                    <li
                      key={secao.titulo}
                      className="py-4 text-left"
                    >
                      <p className="font-serif-luxury text-base font-medium text-[#f9ebe8]">
                        {secao.titulo}
                      </p>
                      <ul className="mt-2 space-y-1.5 pl-1">
                        {secao.opcoes.map((opcao) => (
                          <li
                            key={opcao}
                            className="flex items-center gap-2.5 text-sm font-light text-[#d8ccc7]"
                          >
                            <span
                              aria-hidden="true"
                              className="h-1 w-1 shrink-0 rounded-full bg-[#e0bfb8]"
                            />
                            <span>{opcao}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>

              {CONFIGURACAO_CONVITE.presentes.linkExternoOpcional && (
                <div className="mt-6">
                  <a
                    href={CONFIGURACAO_CONVITE.presentes.linkExternoOpcional}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-rose-gold-outline focus-rose inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap"
                  >
                    <span>Ver lista completa online</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
       * MODAL 2: CONFIRMAÇÃO DE PRESENÇA (RSVP)
       * ================================================================== */}
      <AnimatePresence>
        {modalRsvpAberto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-rsvp-titulo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setModalRsvpAberto(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#e0bfb8]/35 bg-[#121111] p-6 shadow-2xl sm:rounded-3xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setModalRsvpAberto(false)}
                aria-label="Fechar confirmação de presença"
                className="focus-rose absolute top-4 right-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#cfc6c2] transition-colors hover:bg-white/5 hover:text-[#f4c2c2]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="pr-10">
                    <p className="text-xs font-medium tracking-[0.2em] text-[#e0bfb8]">
                      RSVP · Daniela 15 Anos
                    </p>
                    <h3
                      id="modal-rsvp-titulo"
                      className="font-serif-luxury text-rose-gold-metallic mt-1.5 text-2xl sm:text-3xl"
                    >
                      Confirmar Presença
                    </h3>
                  </div>

                  <form onSubmit={handleEnviarRsvp} className="mt-6 space-y-4 text-left">
                    <div>
                      <label
                        htmlFor="rsvp-nome"
                        className="mb-1.5 block text-xs font-medium tracking-wider text-[#e0bfb8]"
                      >
                        Nome completo
                      </label>
                      <input
                        id="rsvp-nome"
                        type="text"
                        required
                        value={rsvpNome}
                        onChange={(event) => setRsvpNome(event.target.value)}
                        placeholder="Digite seu nome completo"
                        className="focus-rose min-h-[46px] w-full rounded-xl border border-[#e0bfb8]/30 bg-[#0a0a0a] px-4 py-2.5 text-sm text-[#f6f2ef] placeholder:text-[#7e7470]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="rsvp-telefone"
                        className="mb-1.5 block text-xs font-medium tracking-wider text-[#e0bfb8]"
                      >
                        Telefone / WhatsApp (DDD + número)
                      </label>
                      <input
                        id="rsvp-telefone"
                        type="tel"
                        required
                        value={rsvpTelefone}
                        onChange={(event) => {
                          setRsvpTelefone(event.target.value);
                          if (rsvpJaConfirmado) {
                            setRsvpJaConfirmado(null);
                          }
                        }}
                        placeholder="(11) 99999-9999"
                        className="focus-rose min-h-[46px] w-full rounded-xl border border-[#e0bfb8]/30 bg-[#0a0a0a] px-4 py-2.5 text-sm text-[#f6f2ef] placeholder:text-[#7e7470]"
                      />
                    </div>

                    <div>
                      <span className="mb-1.5 block text-xs font-medium tracking-wider text-[#e0bfb8]">
                        Você poderá comparecer?
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setRsvpVaiComparecer('sim')}
                          className={`focus-rose min-h-[46px] cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                            rsvpVaiComparecer === 'sim'
                              ? 'border-[#f4c2c2] bg-[#e0bfb8]/18 text-[#fff5f4]'
                              : 'border-[#e0bfb8]/25 bg-[#0a0a0a] text-[#bdb1ac] hover:border-[#e0bfb8]/50'
                          }`}
                        >
                          Sim, eu vou!
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpVaiComparecer('nao')}
                          className={`focus-rose min-h-[46px] cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                            rsvpVaiComparecer === 'nao'
                              ? 'border-[#f4c2c2] bg-[#e0bfb8]/18 text-[#fff5f4]'
                              : 'border-[#e0bfb8]/25 bg-[#0a0a0a] text-[#bdb1ac] hover:border-[#e0bfb8]/50'
                          }`}
                        >
                          Não poderei ir
                        </button>
                      </div>
                    </div>

                    {rsvpVaiComparecer === 'sim' && (
                      <>
                        <div>
                          <label
                            htmlFor="rsvp-acompanhantes"
                            className="mb-1.5 block text-xs font-medium tracking-wider text-[#e0bfb8]"
                          >
                            Acompanhantes
                          </label>
                          <select
                            id="rsvp-acompanhantes"
                            value={rsvpAcompanhantes}
                            onChange={(event) => handleMudarAcompanhantes(event.target.value)}
                            className="focus-rose min-h-[46px] w-full rounded-xl border border-[#e0bfb8]/30 bg-[#0a0a0a] px-4 py-2.5 text-sm text-[#f6f2ef]"
                          >
                            <option value="0">Apenas eu</option>
                            <option value="1">+ 1 acompanhante</option>
                            <option value="2">+ 2 acompanhantes</option>
                            <option value="3">+ 3 acompanhantes</option>
                            <option value="4">+ 4 acompanhantes</option>
                            <option value="5">+ 5 acompanhantes</option>
                            <option value="6">+ 6 acompanhantes</option>
                          </select>
                        </div>

                        {/* Campos dinâmicos para o nome de cada acompanhante selecionado */}
                        {rsvpNomesAcompanhantes.length > 0 && (
                          <div className="space-y-3 rounded-2xl border border-[#e0bfb8]/25 bg-[#0b0a0a]/80 p-4">
                            <p className="text-xs font-medium tracking-wider text-[#f4c2c2]">
                              {rsvpNomesAcompanhantes.length === 1
                                ? 'Nome do acompanhante'
                                : `Nomes dos ${rsvpNomesAcompanhantes.length} acompanhantes`}
                            </p>
                            {rsvpNomesAcompanhantes.map((nomeAcompanhante, indice) => (
                              <div key={`acompanhante-${indice}`}>
                                <label
                                  htmlFor={`rsvp-acompanhante-${indice}`}
                                  className="mb-1 block text-xs text-[#d6cac5]"
                                >
                                  {rsvpNomesAcompanhantes.length === 1
                                    ? 'Nome completo do acompanhante'
                                    : `${indice + 1}º acompanhante`}
                                </label>
                                <input
                                  id={`rsvp-acompanhante-${indice}`}
                                  type="text"
                                  required
                                  value={nomeAcompanhante}
                                  onChange={(event) =>
                                    handleMudarNomeAcompanhante(indice, event.target.value)
                                  }
                                  placeholder={
                                    rsvpNomesAcompanhantes.length === 1
                                      ? 'Digite o nome completo do acompanhante'
                                      : `Digite o nome completo do ${indice + 1}º acompanhante`
                                  }
                                  className="focus-rose min-h-[46px] w-full rounded-xl border border-[#e0bfb8]/30 bg-[#0a0a0a] px-4 py-2.5 text-sm text-[#f6f2ef] placeholder:text-[#7e7470]"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}

                    <div>
                      <label
                        htmlFor="rsvp-recado"
                        className="mb-1.5 block text-xs font-medium tracking-wider text-[#e0bfb8]"
                      >
                        Deixe um recado para a Daniela (opcional)
                      </label>
                      <textarea
                        id="rsvp-recado"
                        rows={2}
                        value={rsvpMensagem}
                        onChange={(event) => setRsvpMensagem(event.target.value)}
                        placeholder="Escreva uma mensagem carinhosa..."
                        className="focus-rose w-full resize-none rounded-xl border border-[#e0bfb8]/30 bg-[#0a0a0a] px-4 py-2.5 text-sm text-[#f6f2ef] placeholder:text-[#7e7470]"
                      />
                    </div>

                    {rsvpJaConfirmado && (
                      <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-xl border border-[#f4c2c2]/55 bg-[#e0bfb8]/12 px-4 py-3 text-xs leading-relaxed text-[#fff2f1]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#f4c2c2]"
                          strokeWidth={2}
                        />
                        <span>{rsvpJaConfirmado}</span>
                      </div>
                    )}

                    {rsvpErro && (
                      <p role="alert" className="text-xs font-medium text-[#f4c2c2]">
                        {rsvpErro}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpEnviando}
                      className="btn-rose-gold focus-rose mt-2 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-75"
                    >
                      {rsvpEnviando ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                          <span>Enviando confirmação...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                          <span>Confirmar Resposta</span>
                        </>
                      )}
                    </button>
                  </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Aviso breve de confirmação enviada (sem segunda tela) */}
      <AnimatePresence>
        {rsvpToast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-4 bottom-5 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-[#e0bfb8]/45 bg-[#121111]/95 px-4 py-3.5 text-left shadow-2xl backdrop-blur-md"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e0bfb8]/40 bg-[#0a0a0a]">
              <Heart className="h-4 w-4 text-[#f4c2c2]" strokeWidth={1.8} />
            </div>
            <p className="flex-1 text-xs leading-relaxed text-[#f6f2ef] sm:text-sm">
              {rsvpToast}
            </p>
            <button
              type="button"
              onClick={() => setRsvpToast(null)}
              aria-label="Fechar aviso"
              className="focus-rose inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#cfc6c2] hover:bg-white/5 hover:text-[#f4c2c2]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
       * LIGHTBOX: VISUALIZAÇÃO EM TELA CHEIA DAS FOTOS
       * ================================================================== */}
      <AnimatePresence>
        {fotoAmpliada && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={fotoAmpliada.legenda}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFotoAmpliada(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-5 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setFotoAmpliada(null)}
              aria-label="Fechar imagem ampliada"
              className="focus-rose absolute top-5 right-5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#e0bfb8]/35 bg-[#121111]/85 text-[#f6f2ef] transition-colors hover:border-[#f4c2c2] hover:text-[#f4c2c2]"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="flex max-h-[88dvh] max-w-md flex-col items-center overflow-hidden rounded-2xl border border-[#e0bfb8]/40 bg-[#121111] p-2.5"
            >
              <img
                src={fotoAmpliada.url}
                alt={fotoAmpliada.legenda}
                referrerPolicy="no-referrer"
                className={`max-h-[74dvh] w-full rounded-xl object-contain ${
                  fotoAmpliada.grayscale ? 'grayscale' : ''
                }`}
              />
              <p className="font-serif-luxury py-3 text-base italic text-[#f4c2c2]">
                {fotoAmpliada.legenda}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
