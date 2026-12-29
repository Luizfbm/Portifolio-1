import type { Locale } from '../lib/locale';
import { casesEn } from './cases.en';

export type CodeTab = { file: string; lang: string; code: string };

export type CaseStudy = {
  slug: string;
  name: string;
  context: string;
  headline: string;
  summary: string;
  /** Aparece na vitrine e no topo do case; texto curto, sem número inventado. */
  readings: { label: string; value: string }[];
  stack: string[];
  links: { label: string; href: string }[];
  /** O evento ou desafio em que o projeto nasceu: uma linha para a vitrine e um parágrafo para o case. */
  challenge?: { short: string; body: string };
  story: string;
  /** Termos do domínio explicados para quem não é da área. */
  glossary?: { term: string; body: string }[];
  /** Prints do produto rodando local com dados de exemplo. O primeiro vira capa na vitrine. */
  /** `tira`: imagem larga que no celular fica grande e passa com o dedo. */
  screens?: { src: string; alt: string; caption: string; tira?: boolean }[];
  /** Troca a nota padrão dos prints quando eles não vêm de uma instância local. */
  screensNote?: string;
  /** Vídeo curto, sem áudio, do produto funcionando. Fica antes dos prints. */
  video?: { src: string; poster: string; label: string; caption: string };
  /** O desenho sai de scripts/arquitetura. `steps` são os passos numerados que aparecem nele. */
  architecture: { alt: string; caption: string; steps: string[] };
  points: { title: string; body: string }[];
  code: CodeTab[];
  closing: string;
};

/**
 * O Fixa virou produto: não entra na lista de cases. O case técnico mora na parte
 * "Como construí" da página do produto, em /fixa.
 */
const fixa: CaseStudy = {
  slug: 'fixa',
  name: 'Fixa',
  context: 'App pessoal em produção',
  headline: 'O material dos meus cursos vira revisão de todo dia no iPhone, mesmo sem internet.',
  summary:
    'Fixa é a PWA que eu uso para não esquecer o que estudo. Subo foto do caderno, PDF, desenho do Excalidraw ou código, uma LLM gera flashcards e exercícios, eu aprovo na Fila e um agendamento FSRS, como o do Anki, decide o que volta em cada dia. O estudo roda no aparelho, sincroniza com um servidor próprio, e o Claude mexe nele pelo MCP.',
  readings: [
    { label: 'entrega', value: '48 PRs em três dias' },
    { label: 'testes', value: '819 no Vitest + ponta a ponta' },
    { label: 'agendamento', value: 'FSRS-7, retenção de 90%' },
    { label: 'IA', value: 'ZDR, sem treino com os dados' }
  ],
  stack: ['TypeScript', 'React', 'PWA', 'Hono', 'SQLite', 'MCP', 'OpenRouter', 'Cloudflare R2', 'Docker', 'Playwright'],
  links: [],
  story:
    'Faço cursos longos, como System Design, algoritmos, AWS e as matérias da faculdade, e esquecia o que tinha visto poucas semanas depois. O material ficava espalhado entre fotos de caderno, desenhos no Excalidraw, PDFs e código, e transformar isso em flashcard à mão dava trabalho demais. No Fixa, cada arquivo vira uma Fonte, a IA propõe os itens e nada entra no estudo sem eu aprovar. A sessão é feita para uma mão só, sem digitar, nos 20 a 30 minutos do dia antes de ver conteúdo novo, e cada item mostra de onde saiu.',
  glossary: [
    {
      term: 'PWA',
      body: 'Progressive Web App: um site que se instala na tela de início do celular e abre como app, com ícone próprio e funcionando sem internet. O Fixa não passa pela App Store.'
    },
    {
      term: 'Fonte',
      body: 'Um arquivo que eu subo (foto, PDF, desenho do Excalidraw, texto ou código) ou um texto que o Claude manda. Todo item gerado aponta para a fonte de onde saiu.'
    },
    {
      term: 'Item de estudo',
      body: 'A menor coisa que se revisa: um flashcard, uma múltipla escolha, um verdadeiro ou falso, ou uma lacuna que se completa escolhendo a opção, sem digitar.'
    },
    {
      term: 'Fila de aprovação',
      body: 'Onde os itens que a IA gerou esperam eu aprovar, editar ou descartar. Só o aprovado entra no estudo.'
    },
    {
      term: 'Repetição espaçada e FSRS',
      body: 'Repetição espaçada é agendar cada item para voltar perto do momento em que eu o esqueceria. O FSRS é o algoritmo que estima esse momento, o mesmo que o Anki oferece.'
    },
    {
      term: 'Local-first',
      body: 'O app guarda os dados no próprio aparelho e funciona sem rede. O servidor recebe as mudanças quando a conexão volta e guarda a cópia oficial.'
    },
    {
      term: 'MCP',
      body: 'Model Context Protocol, o protocolo que deixa um assistente como o Claude usar as ferramentas de outro sistema. Pelo MCP, e com a minha autorização, o Claude lê e altera cursos, fontes e itens do Fixa.'
    },
    {
      term: 'ZDR',
      body: 'Zero Data Retention: o provedor da IA não guarda o que recebeu depois de responder. Toda chamada do Fixa exige isso e proíbe que os dados sirvam para treino.'
    }
  ],
  screensNote:
    'Rodando local, com dados de exemplo. No dev a LLM é falsa, então escrevi à mão os itens da Fila no lugar do texto de exemplo que ela devolve.',
  screens: [
    {
      src: '/assets/cases/fixa-iphone.webp',
      tira: true,
      alt: 'Três telas do Fixa no iPhone, no modo escuro: a Hoje com 20 itens para revisar e 6 esperando aprovação, uma múltipla escolha respondida com a alternativa certa marcada e a explicação, e a Fila com um flashcard gerado de lru-cache.ts e os botões Descartar, Editar e Aprovar.',
      caption:
        'No iPhone, onde o app mora: a Hoje, um exercício rápido corrigido na hora com a explicação, e a Fila com um item gerado esperando aprovação.'
    },
    {
      src: '/assets/cases/fixa-fila.webp',
      alt: 'A Fila no desktop: à esquerda as fontes lru-cache.ts e teorema-cap.md, com três itens cada; à direita o flashcard gerado e os botões Descartar, Editar e Aprovar com as teclas D, E e A.',
      caption: 'A Fila no desktop, com as fontes ao lado. Cada ação tem a sua tecla, e o cartão também sai para os lados com o arrasto.'
    },
    {
      src: '/assets/cases/fixa-ver-na-fonte.webp',
      alt: 'O Ver na fonte aberto sobre a Fila: o arquivo lru-cache.ts com as linhas numeradas e a linha 2, de onde saiu o item, marcada.',
      caption: 'O Ver na fonte abre o original no ponto de onde o item saiu. Aqui é a linha 2 do código; num PDF é a página, num desenho é o bloco.'
    }
  ],
  architecture: {
    alt: 'Arquitetura do Fixa em quatro divisões: quem conversa com o servidor (app no iPhone, IndexedDB e Claude), o servidor Hono (API, geração, sincronização e MCP), IA e dados (OpenRouter, SQLite e Google Drive) e o motor de estudo, que roda nos dois lados.',
    caption:
      'Sem rede, o estudo segue no aparelho com o IndexedDB, e a sincronização acerta tudo quando a conexão volta. O motor de estudo é o mesmo módulo nos dois lados.',
    steps: [
      'O app envia a foto, o PDF, o desenho ou o código.',
      'A API guarda o original no R2 e passa a fonte para a geração.',
      'A LLM propõe os itens, sem guardar nem treinar com o material.',
      'O que passa na validação vai para o SQLite e espera na Fila.',
      'A sincronização pega só o que mudou desde a última vez.',
      'O iPhone recebe os itens, eu aprovo e estudo mesmo sem rede.'
    ]
  },
  points: [
    {
      title: 'Nada entra sem aprovação',
      body: 'Cada fonte vai sozinha para a LLM, num trabalhador dentro do próprio servidor, e a fila é a tabela de fontes no SQLite. O que volta passa por uma validação em TypeScript puro: quatro alternativas distintas, lacuna com o marcador e uma resposta certa que não se entrega por ser a mais longa. O item que não passa é descartado, e o resto espera na Fila.'
    },
    {
      title: 'Ver na fonte',
      body: 'Todo item guarda uma âncora: a página do PDF, as linhas do texto ou o bloco do desenho. Um toque abre o original naquele ponto, com o pdf.js para PDF e a mesma leitura do Excalidraw que vai para a LLM. O que já foi aberto fica no Cache Storage e abre sem rede.'
    },
    {
      title: 'Local-first de verdade',
      body: 'Itens, respostas e o que ainda não subiu ficam no IndexedDB, e o service worker guarda o app inteiro. A sincronização é um endpoint próprio com cursor: respostas só se acrescentam, itens seguem a última edição e um aparelho que perdeu tudo reconstrói o histórico pelo servidor.'
    },
    {
      title: 'Agendamento recalculado',
      body: 'O FSRS-7 decide o próximo intervalo, com os passos de 1 e 10 minutos do Anki. O agendamento não é guardado: sai do histórico de respostas, reaplicado em ordem, e por isso o aparelho e o servidor chegam no mesmo Hoje.'
    },
    {
      title: 'Claude pelo MCP',
      body: 'O Fixa é um servidor MCP remoto, com o servidor de autorização OAuth 2.1 no mesmo processo: PKCE, documento do cliente por URL e tokens guardados só como hash. São 21 tools para o Claude ler e mexer em cursos, fontes, itens, Hoje e Progresso. O que ele apaga fica 7 dias em Apagados recentemente.'
    },
    {
      title: 'Privacidade',
      body: 'A chave da LLM fica só no servidor. Toda chamada vai com coleta de dados negada e zero retenção, e um teste confere isso para cada tipo de fonte. Cada chamada fica registrada com o provedor que atendeu, os tokens e o custo.'
    },
    {
      title: 'Operação',
      body: 'Cada PR roda typecheck, lint, as suítes de motor e API e o ponta a ponta no WebKit. Na main, a imagem Docker passa por um teste de fumaça, vai para o GHCR com a tag do commit e sobe por um runner próprio na VPS, atrás de um Cloudflare Tunnel e sem porta aberta. Voltar uma versão é trocar a tag, e o SQLite tem backup diário no Google Drive.'
    },
    {
      title: 'Feito com agentes de IA',
      body: 'Escrevi a spec e as decisões antes do código, e as telas foram desenhadas no pen.dev. Cada ticket virou uma issue: um agente Claude implementou com TDD na própria worktree, um revisor Gemini leu o PR depois do CI verde e o merge só entrou com a tela validada no navegador. Do primeiro commit, em 5 de dezembro de 2026, ao 48º pull request foram três dias.'
    }
  ],
  code: [
    {
      file: 'motor.ts',
      lang: 'TypeScript',
      code: `// Um agendador por retenção desejada. Sem fuzz: o mesmo histórico dá sempre o mesmo agendamento.
// Passos como no Anki: item novo passa por 1 min e 10 min antes de o FSRS espaçar em dias.
for (const retencao of new Set([ajustes.retencaoDesejada, ...Object.values(ajustes.retencaoPorCurso)])) {
  agendadores.set(
    retencao,
    await DefaultScheduler({
      desiredRetention: retencao,
      learningSteps: ['1m', '10m'],
      relearningSteps: ['10m'],
      allowModelOverride: false,
      enableFuzz: false,
    }),
  )
}

function reaplicar(item: ItemDeEstudo, respostas: Resposta[]): Estado {
  const ordenadas = respostas.filter((r) => !r.desfeitaEm).sort(porHora)
  let cartao = cartaoNovo(item)
  const revisoes: Resposta[] = []
  for (const resposta of ordenadas) {
    if (cartao.scheduleStatus === 'review') revisoes.push(resposta)
    cartao = comNota(item, cartao, resposta)
  }
  return { cartao, respostas: ordenadas.map((r) => new Date(r.respondidaEm)), revisoes }
}`
    },
    {
      file: 'geracao.ts',
      lang: 'TypeScript',
      code: `/**
 * A correta não pode se entregar por ser a mais longa: ela é recusada quando passa da mais longa das
 * outras em mais da metade (e em mais de 12 caracteres, para não implicar com respostas de uma palavra).
 */
function corretaSeEntregaPeloTamanho(opcoes: string[], indice: number): boolean {
  const correta = opcoes[indice]!.length
  const maiorDasOutras = Math.max(...opcoes.filter((_, i) => i !== indice).map((o) => o.length))
  return correta > maiorDasOutras * 1.5 && correta - maiorDasOutras > 12
}

case 'multipla_escolha': {
  const enunciado = texto(item.enunciado)
  const alternativas = listaDeTextos(item.alternativas)
  if (!enunciado) return { problema: 'múltipla escolha sem enunciado' }
  if (!alternativas || alternativas.length !== 4) return { problema: 'múltipla escolha sem 4 alternativas' }
  if (!indiceValido(item.indice_correta, 4)) return { problema: 'múltipla escolha com índice inválido' }
  if (new Set(alternativas.map(normalizar)).size !== 4) return { problema: 'múltipla escolha com alternativas repetidas' }
  if (corretaSeEntregaPeloTamanho(alternativas, item.indice_correta)) {
    return { problema: 'múltipla escolha com a correta bem mais longa que as outras' }
  }
  return pronto({ tipo: 'multipla_escolha', enunciado, alternativas, indiceCorreta: item.indice_correta })
}`
    },
    {
      file: 'openrouter.ts',
      lang: 'TypeScript',
      code: `/**
 * Privacidade: só endpoints que não coletam dados para treino e com Zero Data Retention;
 * se nenhum servir, a chamada falha em vez de cair noutro. require_parameters garante que o provedor
 * aceita o response_format, para o schema estrito valer sempre.
 */
const PROVEDOR = { data_collection: 'deny', zdr: true, require_parameters: true } as const

async gerarItens(pedido) {
  const existentes = blocoDosExistentes(pedido.existentes, pedido.mais)
  const corpo = await chamarComNovasTentativas(
    JSON.stringify({
      model: modelo,
      messages: [{ role: 'user', content: [texto(PROMPT), ...partesDaFonte(pedido), ...(existentes ? [texto(existentes)] : [])] }],
      response_format: { type: 'json_schema', json_schema: { name: 'itens_de_estudo', strict: true, schema: SCHEMA } },
      reasoning: { effort: 'medium' },
      provider: PROVEDOR,
      ...(pedido.fonte.tipo === 'pdf' ? { plugins: PLUGINS_DE_PDF } : {}),
    }),
  )
  const u = corpo.usage ?? {}
  const uso: UsoDaLlm = {
    modelo,
    provedor: corpo.provider ?? null,
    tokensEntrada: u.prompt_tokens ?? 0,
    tokensSaida: u.completion_tokens ?? 0,
    tokensRaciocinio: u.completion_tokens_details?.reasoning_tokens ?? 0,
    custoUsd: typeof u.cost === 'number' ? u.cost : null,
  }`
    }
  ],
  closing:
    'A IA faz a parte repetitiva, que é ler o material e propor os itens, e nada entra no estudo sem passar por mim.'
};

export const cases: CaseStudy[] = [
  {
    slug: 'nasa-space-apps-2026',
    name: 'NASA Space Apps 2026',
    context: 'Desafio mundial da NASA',
    headline: 'Um lander no polo sul da Lua vai ver o Sol e a Terra? Por quanto tempo?',
    summary:
      'Lunar Landing Site Navigator, o projeto do nosso time no NASA Space Apps Challenge 2026. Você escolhe um Site e uma Window, e o app diz quando o Sol e a Terra somem e qual feição do relevo esconde cada um. FastAPI e NumPy no motor, SPICE e os mapas do LOLA nos dados, React e Three.js na interface.',
    readings: [
      { label: 'sites', value: '134, 130 do Artemis' },
      { label: 'horizonte', value: '720 raios em 3 resoluções' },
      { label: 'efemérides', value: 'SPICE com DE440' },
      { label: 'validação', value: '29 de 32 checagens passam' }
    ],
    stack: ['Python', 'FastAPI', 'NumPy', 'SPICE', 'rasterio', 'React', 'TypeScript', 'Three.js'],
    links: [
      { label: 'Repositório', href: 'https://github.com/Luizfbm/terminators-lunar' },
      { label: 'lunar.luizfbm.win', href: 'https://lunar.luizfbm.win' }
    ],
    challenge: {
      short: 'O hackathon mundial da NASA: dois dias, dados abertos da agência, 14 e 15 de novembro de 2026.',
      body: 'O NASA Space Apps Challenge é o hackathon mundial da NASA, que a agência apresenta como o maior hackathon anual do mundo. Em dois dias, times reunidos em centenas de eventos locais usam dados abertos da NASA e de 17 agências espaciais parceiras para resolver desafios escritos por especialistas delas. A edição de 2026 aconteceu em 14 e 15 de novembro, com times de até seis pessoas. O nosso escolheu o desafio Lunar Landing Site Navigator.'
    },
    story:
      'No polo sul da Lua o Sol fica a cerca de 1,5° do horizonte e dá uma volta nele por mês, então uma única crista decide se o painel solar funciona. Levamos isso para o desafio Lunar Landing Site Navigator como uma pergunta só: daquele ponto, naquela janela, o lander vê o Sol e a Terra? Todo o cálculo fica no backend, a Query inteira cabe no link e cada resposta nomeia o que escondeu o Sol ou a Terra. O Sol importa porque é ele que carrega os painéis, e a Terra porque sem ela à vista não há comunicação direta.',
    glossary: [
      {
        term: 'Site',
        body: 'Um ponto exato na superfície da Lua, dado por latitude e longitude. O app tem 134 deles, e uma coordenada digitada também vira um Site.'
      },
      {
        term: 'Window',
        body: 'O período que a pergunta cobre: um instante de início e uma duração. O padrão é um mês lunar, cerca de 29,5 dias.'
      },
      {
        term: 'Artemis',
        body: 'O programa da NASA para levar pessoas de volta à Lua. 130 dos Sites vêm de uma lista de candidatos de pouso publicada para ele.'
      },
      {
        term: 'O motor',
        body: 'A parte do sistema que faz as contas. Recebe o Site e a Window, calcula onde o Sol e a Terra estão no céu e compara com o relevo em volta. É um programa em Python que roda no servidor, e a tela só mostra o resultado.'
      },
      {
        term: 'Efemérides',
        body: 'Tabelas que dizem onde cada astro está em cada instante. É por elas que o motor sabe em que direção ficam o Sol e a Terra vistos da Lua.'
      },
      {
        term: 'SPICE e DE440',
        body: 'SPICE é o conjunto de ferramentas da NASA para calcular posições no espaço, o mesmo usado em missões reais. DE440 é a efeméride que ele lê: o arquivo do JPL com as órbitas do Sol, da Terra e da Lua.'
      },
      {
        term: 'DEM',
        body: 'Sigla de Digital Elevation Model, um mapa de alturas do terreno. Cada quadradinho guarda a altitude daquele pedaço de chão. Num DEM de 20 m há um valor a cada 20 metros, e quanto menor o número, mais detalhe.'
      },
      {
        term: 'LOLA',
        body: 'Lunar Orbiter Laser Altimeter, o instrumento da sonda LRO da NASA que mede a altura do solo lunar disparando laser da órbita. Os DEMs que o motor usa vêm dessas medições.'
      },
      {
        term: 'Horizon mask',
        body: 'A linha do horizonte vista de um Site. Para cada direção em volta, guarda a altura do relevo mais alto naquela direção. Se o Sol está abaixo dessa linha, ele está escondido.'
      },
      {
        term: 'Occluder',
        body: 'A montanha, a crista ou a borda de cratera que forma o horizonte numa direção. É o que esconde o Sol ou a Terra.'
      },
      {
        term: 'IAU e Gazetteer',
        body: 'A IAU é a União Astronômica Internacional, que dá os nomes oficiais a crateras e montanhas. O Gazetteer é o catálogo desses nomes, e é dele que sai o nome do que escondeu o Sol.'
      },
      {
        term: 'Sunset e Earthset',
        body: 'O instante em que o Sol, ou a Terra, some atrás do relevo. Sunrise e Earthrise são a volta. No polo, quem causa isso quase sempre é o terreno, não a rotação da Lua.'
      },
      {
        term: 'Sun fraction',
        body: 'A parte do disco do Sol que está acima do horizonte num instante, de 0 a 100%.'
      },
      {
        term: 'JPL Horizons',
        body: 'Serviço do JPL, laboratório da NASA, que calcula a posição dos astros. Serve de referência independente para conferir se os números do motor batem.'
      }
    ],
    screensNote: 'Capturas do app publicado em lunar.luizfbm.win.',
    video: {
      src: '/assets/cases/terminators-lunar-demo.mp4',
      poster: '/assets/cases/terminators-lunar-demo-poster.webp',
      label:
        'Vídeo do app: do mapa do polo sul o lander pousa no Connecting Ridge CR03, a Window de 14 dias é escolhida e a vista do chão mostra a Terra descendo atrás da crista e o Sol sumindo atrás do relevo.',
      caption:
        'O fluxo inteiro no app publicado: escolho o Site CR03 no Connecting Ridge e uma Window de 14 dias com o VIPER. Na vista do chão, o período sem link mostra a Terra descendo atrás da crista, e o de bateria mostra o Sol já atrás do relevo.'
    },
    screens: [
      {
        src: '/assets/cases/terminators-lunar-chao.webp',
        alt: 'Vista do chão no Site 001, Connecting Ridge: o Sol sobre o relevo, a Terra no alto, a linha do tempo da Window e o painel com as horas de Sol e de Terra.',
        caption:
          'A vista do chão no Connecting Ridge. Nesta Window o Sol não se põe, e a Terra some atrás de Mons Malapert, a 134 km.'
      },
      {
        src: '/assets/cases/terminators-lunar-mapa.webp',
        alt: 'Mapa do polo sul da Lua com as regiões marcadas, entre elas Connecting Ridge, Mons Malapert, Haworth, Nobile Rim e Shackleton.',
        caption: 'O polo sul visto de cima, com as regiões do catálogo e o Site escolhido.'
      },
      {
        src: '/assets/cases/terminators-lunar-prova.webp',
        alt: 'Página Prova com a tabela de onde um número pode errar: fonte do erro, tamanho, efeito na resposta e de onde vem o tamanho.',
        caption: 'A página Prova abre dizendo onde um número pode errar, antes de listar as checagens.'
      }
    ],
    architecture: {
      alt: 'Arquitetura do Lunar Landing Site Navigator em cinco divisões: navegador, entrada com Cloudflare Tunnel e Caddy, API em FastAPI com fila e assistente, motor em Python e os dados abertos do SPICE, da IAU e do LOLA.',
      caption:
        'O assistente não calcula nada: a LLM só escolhe qual operação da própria API ler. Com a fila cheia, a API responde que está ocupada em vez de travar.',
      steps: [
        'A tela manda o ponto da Lua e o período.',
        'O túnel recebe o pedido sem nenhuma porta aberta na VPS.',
        'O Caddy entrega o site e repassa a pergunta para a API.',
        'A API procura no cache e, se não achar, entra na fila.',
        'O motor cruza a posição do Sol e da Terra com o horizonte do lugar.',
        'Volta quando cada um aparece, some e atrás de qual relevo.'
      ]
    },
    points: [
      {
        title: 'Horizonte em três resoluções',
        body: 'Um raio a cada 0,5° de azimute sobre DEMs aninhados: 20 m até 5 km, 80 m até 100 km e 240 m até 300 km. Cada raio considera a curvatura da Lua e guarda o ângulo mais alto.'
      },
      {
        title: 'O que escondeu',
        body: 'Cada Sunset, Sunrise, Earthset e Earthrise sai com o Occluder: azimute, distância e o nome da feição no Gazetteer da IAU.'
      },
      {
        title: 'Sol como disco',
        body: 'O Sol conta como visível enquanto qualquer pedaço do disco está acima do horizonte, e a Terra conta pelo centro. Um Sol parcialmente à vista nunca arredonda para 0% nem para 100%.'
      },
      {
        title: 'Validação sem ajuste',
        body: 'São 32 checagens publicadas contra o JPL Horizons, o eclipse de 14/03/2025, o mapa de 18,6 anos da NASA e pousos reais. 29 passam, 2 falham e 1 é só um exemplo. Nenhuma tolerância mudou para uma checagem passar, e as que falham aparecem primeiro.'
      },
      {
        title: 'Controles negativos',
        body: 'Parte das checagens precisa falhar de propósito, como girar a silhueta do horizonte 1° ou deslocar o tempo em 10 minutos. Elas mostram que o teste distingue uma resposta errada de uma certa.'
      },
      {
        title: 'Operação',
        body: 'Três containers num VPS com Docker Compose: backend, Caddy e Cloudflare Tunnel. O motor roda 4 execuções por vez, e com a fila cheia a API responde 503 busy com Retry-After.'
      },
      {
        title: 'Feito com agentes de IA',
        body: 'O time escolheu a pergunta, os dados, os modelos e as tolerâncias. Agentes escreveram a maior parte do código em branches próprias, e um pull request só entrou com o diff lido e os checks verdes. Os números do app vêm dos dados da NASA, não de um modelo de linguagem.'
      }
    ],
    code: [
      {
        file: 'horizon.py',
        lang: 'Python',
        code: `def look(distances: Array, band: Band) -> tuple[Array, Array, Array, Array]:
    lat, lon = _destination(latitude_deg, longitude_deg, azimuths, distances)
    x, y = _project(band, lat, lon, longitude_deg)
    terrain = _heights(Path(folder), band, x, y, reads)
    theta = distances / MOON_RADIUS_M
    radius = MOON_RADIUS_M + terrain
    elevation = np.degrees(
        np.arctan2(radius * np.cos(theta) - observer_radius, radius * np.sin(theta))
    )
    return elevation, lat, lon, terrain

# The bands don't depend on each other and numpy lets go of the GIL in its loops, so
# they run side by side; they are merged in ladder order, as one after the other would.
with ThreadPoolExecutor(max_workers=len(bands)) as pool:
    found = list(pool.map(band_peaks, bands))
for peak, distance, lat, lon, terrain in found:
    better = peak > best
    best = np.where(better, peak, best)
    best_distance = np.where(better, distance, best_distance)
    best_lat = np.where(better, lat, best_lat)
    best_lon = np.where(better, lon, best_lon)
    best_height = np.where(better, terrain, best_height)`
      },
      {
        file: 'geometry.py',
        lang: 'Python',
        code: `def disc_above(center: float, radius: float) -> float:
    if center - radius >= 0:
        return 1.0
    if center + radius <= 0:
        return 0.0
    x = max(-1.0, min(1.0, center / radius))
    return 0.5 + math.asin(x) / math.pi + x * math.sqrt(max(0.0, 1.0 - x * x)) / math.pi


def angle_between(a: tuple[float, float, float], b: tuple[float, float, float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    magnitude = math.sqrt(sum(x * x for x in a) * sum(y * y for y in b))
    return math.acos(max(-1.0, min(1.0, dot / magnitude)))`
      },
      {
        file: 'engine.py',
        lang: 'Python',
        code: `def sun_fraction(self) -> float:
    over_horizon = self._sun_over_terrain
    behind_earth = geometry.circle_overlap_fraction(
        self.sun_radius_rad,
        self.earth_radius_rad,
        geometry.angle_between(self.sun.vector_km, self.earth.vector_km),
    )
    return max(0.0, min(1.0, over_horizon * (1.0 - behind_earth)))


def _refine(left: Look, right: Look, body: Seen, look: Callable[[datetime], Look]) -> datetime:
    """Bisect the instant the body crosses the horizon, to about one second."""
    before, after = left.instant, right.instant
    was_above = left.above(body)
    while (after - before).total_seconds() > 0.5:
        middle = before + (after - before) / 2
        if look(middle).above(body) == was_above:
            before = middle
        else:
            after = middle
    return round_second(before + (after - before) / 2)`
      }
    ],
    closing:
      'O app responde uma pergunta só e mostra, na mesma página, onde essa resposta pode estar errada.'
  },
  {
    slug: 'chrono-crash',
    name: 'Chrono Crash',
    context: 'Full-stack challenge',
    headline: 'Crash game com dinheiro, realtime e observabilidade.',
    summary:
      'React/Vite na frente, NestJS partido em Game e Wallet, RabbitMQ carregando comando financeiro, Keycloak, Kong, PostgreSQL, Prisma, Socket.IO e uma stack de observabilidade inteira.',
    readings: [
      { label: 'serviços', value: '2, Game e Wallet' },
      { label: 'mensageria', value: 'RabbitMQ, outbox/inbox' },
      { label: 'fairness', value: 'HMAC SHA-256' },
      { label: 'coverage', value: '84.58%' }
    ],
    stack: ['NestJS', 'React/Vite', 'RabbitMQ', 'Keycloak', 'Kong', 'Prisma', 'Socket.IO', 'OpenTelemetry'],
    links: [{ label: 'Repositório', href: 'https://github.com/Luizfbm/fullstack-challenge' }],
    story:
      'Peguei o desafio como um cassino realtime. Queria deixar claro onde cada responsabilidade mora. O Game Service não mexe direto no saldo, o Wallet Service cuida do ledger em centavos com BigInt, o Kong concentra a entrada, o Keycloak emite identidade, o Socket.IO publica os eventos da rodada e a observabilidade deixa a operação auditável.',
    video: {
      src: '/assets/cases/chrono-crash-demo.mp4',
      poster: '/assets/cases/chrono-crash-demo-poster.webp',
      label:
        'Vídeo de uma rodada do Chrono Crash: aposta de R$ 50,00 na contagem, o multiplicador sobe, cash out em 1.80x, o saldo do topo sobe e a rodada termina em crash.',
      caption:
        'Uma rodada inteira rodando local: aposto R$ 50,00 na contagem, saco em 1.80x e o saldo do topo sobe com o pagamento. A rodada segue sem mim até o crash. Cortei parte da contagem e da subida para caber.'
    },
    screens: [
      {
        src: '/assets/cases/chrono-crash-rodada.webp',
        alt: 'Tela do Chrono Crash durante uma rodada: multiplicador em 1.09x, aposta de R$ 10,00 aceita e botão de cash out ativo.',
        caption: 'Rodada em andamento com aposta aceita. O saldo do topo vem do Wallet Service, o multiplicador chega pelo Socket.IO.'
      },
      {
        src: '/assets/cases/chrono-crash-grafana.webp',
        alt: 'Dashboard do Grafana com volume de apostas, total apostado, payouts, crashes por faixa, RTP e eventos WebSocket.',
        caption: 'O dashboard provisionado no Grafana, com as métricas que o jogo exporta para o Prometheus.'
      }
    ],
    architecture: {
      alt: 'Arquitetura do Chrono Crash em cinco divisões: navegador, entrada com Kong e Keycloak, serviços Game e Wallet ligados pelo RabbitMQ, um banco PostgreSQL para cada serviço e observabilidade com OpenTelemetry, Jaeger, Prometheus e Grafana.',
      caption:
        'Game e Wallet nunca se chamam direto: o dinheiro só anda pela fila. Se a mesma mensagem chegar duas vezes, a carteira reconhece e não cobra de novo.',
      steps: [
        'A pessoa aposta, e o pedido chega ao Kong.',
        'O Kong confere o limite de pedidos e manda para o Game.',
        'O Game grava a aposta e o comando de débito juntos.',
        'O comando entra na fila do RabbitMQ.',
        'O Wallet tira o comando da fila.',
        'O saldo é descontado, e o comando fica marcado como feito.'
      ]
    },
    points: [
      {
        title: 'Consistência financeira',
        body: 'O Game não altera saldo direto. Débito e crédito passam por RabbitMQ, outbox no Game, inbox no Wallet e comandos idempotentes.'
      },
      {
        title: 'Realtime auditável',
        body: 'A rodada publica snapshot, abertura de apostas, ticks, crash, settlement, apostas e cashouts por Socket.IO.'
      },
      {
        title: 'Operação observável',
        body: 'Prometheus mede apostas, cashouts, WebSocket, RTP, auto bet e comandos de wallet. Jaeger recebe traces via OTEL.'
      },
      {
        title: 'Segurança e identidade',
        body: 'Keycloak cuida do login com authorization code flow e PKCE no frontend. Os serviços NestJS validam JWT por JWKS.'
      },
      {
        title: 'Mecânica verificável',
        body: 'Provably fair com serverSeedHash antes da rodada, serverSeed revelado depois do crash, HMAC SHA-256, auto cashout e auto bet Martingale.'
      },
      {
        title: 'Testes',
        body: 'Bun test, Vitest, Playwright, E2E de API e de browser, healthchecks no Docker e quality gate por baseline. O README registra 17 testes E2E de API, 7 de browser, 84.58% de coverage e 1.46% de duplicação.'
      }
    ],
    code: [
      {
        file: 'provably-fair.ts',
        lang: 'TypeScript',
        code: `import { createHash, createHmac } from "node:crypto";

export class ProvablyFair {
  static hashSeed(seed: string): string {
    return createHash("sha256").update(seed).digest("hex");
  }

  static verifySeed(serverSeed: string, serverSeedHash: string): boolean {
    return ProvablyFair.hashSeed(serverSeed) === serverSeedHash;
  }

  static calculateCrashPointBp(input: CrashPointInput): number {
    const digest = createHmac("sha256", input.serverSeed)
      .update(\`\${input.clientSeed}:\${input.nonce}\`)
      .digest("hex");

    const sample = BigInt(\`0x\${digest.slice(0, 13)}\`);
    const maxSample = 2n ** 52n;
    const numerator = maxSample * BigInt(10000 - input.houseEdgeBp);
    const denominator = maxSample - sample;
    const multiplierBp = Number(numerator / denominator);

    return Math.max(10000, multiplierBp);
  }
}`
      },
      {
        file: 'place-bet.use-case.ts',
        lang: 'TypeScript',
        code: `private async dispatchDebitThroughOutbox(input: {
  amountCents: bigint;
  betId: string;
  playerId: string;
  referenceId: string;
  roundId: string;
  username: string;
}): Promise<{ applied: boolean; balanceCents: bigint }> {
  const message = await this.walletOutboxRepository.enqueue({
    id: this.idGenerator.generate(),
    type: "WALLET_DEBIT",
    status: "IN_FLIGHT",
    roundId: input.roundId,
    betId: input.betId,
    playerId: input.playerId,
    amountCents: input.amountCents,
    referenceId: input.referenceId,
    reason: "BET_PLACED",
  });

  await this.walletOutboxDispatcher.dispatchMessage(message);
  const stored = await this.walletOutboxRepository.findById(message.id);

  if (stored?.status !== "SUCCEEDED" || stored.responseBalanceCents === null) {
    throw new WalletOperationRejectedError(
      stored?.errorCode ?? "WALLET_DEBIT_FAILED",
      stored?.errorMessage ?? "Wallet debit failed",
    );
  }

  return {
    applied: stored.responseApplied ?? true,
    balanceCents: stored.responseBalanceCents,
  };
}`
      },
      {
        file: 'wallet-inbox.repository.ts',
        lang: 'TypeScript',
        code: `async process(command: WalletInboxCommand): Promise<WalletInboxResponse> {
  return this.prisma.$transaction(async (prisma) => {
    const existing = await prisma.walletInboxMessage.findUnique({
      where: { referenceId: command.data.referenceId },
    });

    if (existing?.status === "PROCESSED" || existing?.status === "FAILED") {
      return this.toDuplicateResponse(existing);
    }

    const wallet = await prisma.wallet.findUnique({
      where: { playerId: command.data.playerId },
    });

    if (!wallet) {
      return this.reject(prisma, command, "WALLET_NOT_FOUND");
    }

    const amountCents = BigInt(command.data.amountCents);

    if (command.pattern === "wallet.debit" && wallet.balanceCents < amountCents) {
      return this.reject(prisma, command, "INSUFFICIENT_FUNDS");
    }

    const nextBalance =
      command.pattern === "wallet.debit"
        ? wallet.balanceCents - amountCents
        : wallet.balanceCents + amountCents;

    await prisma.wallet.update({ where: { id: wallet.id }, data: { balanceCents: nextBalance } });
    await prisma.walletTransaction.create({
      data: { walletId: wallet.id, amountCents, referenceId: command.data.referenceId },
    });
  });
}`
      }
    ],
    closing:
      'O case mostra a separação de contexto. Dinheiro passa por mensageria idempotente, e a operação fica instrumentada.'
  },
  {
    slug: 'iaejovem',
    name: 'IAeJovem',
    context: 'HackFaesa2025',
    headline: 'Apoio emocional dentro da rotina escolar, sem expor a conversa do estudante.',
    summary:
      'Estudantes conversam com a Ayla, uma IA de tom acolhedor. Professores veem score e sinal de atenção, mas não leem o conteúdo privado. Chat, score e painel ficam em camadas diferentes.',
    readings: [
      { label: 'perfis', value: '3, aluno, professor, admin' },
      { label: 'score', value: '0 a 10, sem abrir a conversa' },
      { label: 'IA', value: 'Abacus.AI, streaming' },
      { label: 'trilha', value: 'auditoria de ação sensível' }
    ],
    stack: ['Next.js 14', 'TypeScript', 'PostgreSQL', 'Prisma', 'NextAuth', 'Abacus.AI'],
    links: [{ label: 'Repositório', href: 'https://github.com/Luizfbm/IAeJovem-HackFaesa2025' }],
    story:
      'O estudante precisa de um espaço reservado para falar. A escola precisa perceber quando algo merece atenção. O projeto separa o chat privado, o score emocional e o painel pedagógico.',
    video: {
      src: '/assets/cases/iaejovem-demo.mp4',
      poster: '/assets/cases/iaejovem-demo-poster.webp',
      label:
        'Vídeo do IAeJovem: o estudante abre a conversa, conta que está cansado com a semana de provas, a Ayla responde acolhendo e perguntando mais, e no fim aparece a loja de recompensas.',
      caption:
        'Do painel do estudante até a conversa com a Ayla e a loja de pontos. O app está rodando local, e as respostas da IA neste vídeo são textos de exemplo.'
    },
    screens: [
      {
        src: '/assets/cases/iaejovem-conversa.webp',
        alt: 'Conversa com a Ayla: o estudante conta que está cansado com a semana de provas e a Ayla responde acolhendo e perguntando o que pesa mais.',
        caption: 'Conversa com a Ayla. A resposta da IA neste print é um texto de exemplo.'
      },
      {
        src: '/assets/cases/iaejovem-painel.webp',
        alt: 'Painel do estudante com atalhos para conversar, ver pontos e a loja, e contadores de conversas e pontos.',
        caption: 'Painel do estudante, com pontos, conversas da semana e a loja de resgates.'
      }
    ],
    architecture: {
      alt: 'Arquitetura do IAeJovem em cinco divisões: aluno, professor e administração, login com middleware, um painel em Next.js para cada papel, as API Routes e, por fim, a Abacus.AI e o PostgreSQL com Prisma.',
      caption:
        'A IA externa só conversa. A nota sai de uma conta feita no próprio servidor, e o texto do aluno fica fora dos outros painéis.',
      steps: [
        'O aluno entra com a conta dele.',
        'O middleware confere o papel e abre só o painel dele.',
        'Cada mensagem vai para a rota de chat.',
        'A Abacus.AI escreve a fala da Ayla, que chega aos poucos.',
        'Quando a conversa acaba, outra rota calcula a nota.',
        'Nota e pontos vão para o banco, com um aviso se a nota for baixa.'
      ]
    },
    points: [
      {
        title: 'Privacidade desde o desenho',
        body: 'O professor acompanha score e alerta. A conversa em si continua fora do painel.'
      },
      {
        title: 'Além do chat',
        body: 'Tem pontos, resgates, dashboards, notificações, auditoria e ações em massa.'
      },
      {
        title: 'A Ayla tem voz própria',
        body: 'A conversa foi escrita para soar acolhedora, jovem e direta.'
      }
    ],
    code: [
      {
        file: 'chat/route.ts',
        lang: 'TypeScript',
        code: `const systemPrompt = \`Você é a Ayla, uma companheira empática que conversa com estudantes.
PERSONALIDADE:
- Empática, jovem, acolhedora e compreensiva
- Valida sentimentos sem julgamento
- Faz perguntas abertas para o estudante se expressar
DIRETRIZES:
- Use o nome "\${firstName}" ocasionalmente, de forma natural
- Responda de forma concisa (máximo 3 frases por vez)
- Se o estudante mencionar algo sério, sugira buscar ajuda\`;

const response = await fetch("https://apps.abacus.ai/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: \`Bearer \${process.env.ABACUSAI_API_KEY}\`,
  },
  body: JSON.stringify({
    model: "gpt-4.1-mini",
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    stream: true,
  }),
});`
      },
      {
        file: 'middleware.ts',
        lang: 'TypeScript',
        code: `export default withAuth(function middleware(request) {
  const { pathname } = request.nextUrl;
  const userRole = request.nextauth.token.role;

  if (pathname.startsWith("/aluno") && userRole !== "ALUNO") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (pathname.startsWith("/professor") && userRole !== "PROFESSOR") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (pathname.startsWith("/admin") && userRole !== "ADMINISTRADOR") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
});`
      },
      {
        file: 'resgatar/route.ts',
        lang: 'TypeScript',
        code: `const code = \`IAJ-\${Date.now()}-\${Math.random().toString(36).slice(2, 11).toUpperCase()}\`;

const redemption = await prisma.$transaction(async (tx) => {
  const redemption = await tx.redemption.create({
    data: { userId: user.id, productId: product.id, code, status: "AGUARDANDO_RETIRADA" },
  });

  await tx.user.update({
    where: { id: user.id },
    data: { points: { decrement: product.pointsCost } },
  });

  await tx.product.update({
    where: { id: product.id },
    data: { stock: { decrement: 1 } },
  });

  await tx.notification.create({
    data: {
      userId: user.id,
      message: \`Você resgatou: \${product.name}. Código de retirada: \${code}\`,
    },
  });

  return redemption;
});`
      }
    ],
    closing:
      'IA em produto sensível: útil para a escola, com um limite implementado para a privacidade de quem fala.'
  },
  {
    slug: 'case-flow',
    name: 'Case Flow',
    context: 'InovaApp2025',
    headline: 'Conversa solta entra, chamado organizado sai.',
    summary:
      'Sistema de chamados com Kanban, controle por setor e um chatbot que entende a mensagem do usuário, extrai contexto e cria o ticket já com título, categoria e prioridade.',
    readings: [
      { label: 'entrada', value: 'mensagem → ticket' },
      { label: 'status', value: '4 colunas no Kanban' },
      { label: 'papéis', value: 'Admin, TI, SAC, Financeiro' },
      { label: 'histórico', value: 'conversa vira contexto' }
    ],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'NextAuth', 'NLP'],
    links: [{ label: 'Repositório', href: 'https://github.com/Luizfbm/CaseFlow-EQPDEV' }],
    story:
      'O usuário explica o problema do jeito dele, e o time precisa de um ticket organizado para agir. A IA fica nessa passagem. Ela entende a mensagem, sugere estrutura e entrega ao Kanban um chamado mais pronto para triagem.',
    video: {
      src: '/assets/cases/case-flow-demo.mp4',
      poster: '/assets/cases/case-flow-demo-poster.webp',
      label:
        'Vídeo do Case Flow: no chatbot, a pessoa escreve que a impressora do segundo andar não imprime, recebe um resumo com título, departamento TI e prioridade alta, confirma e o chamado é criado.',
      caption:
        'A mensagem vira um resumo de chamado, a pessoa confirma e o chatbot cria. O app está rodando local, e a análise da IA neste vídeo é de exemplo.'
    },
    screens: [
      {
        src: '/assets/cases/case-flow-kanban.webp',
        alt: 'Dashboard Kanban do Case Flow com chamados novos, em progresso, finalizados e retornados, cada um com setor e prioridade.',
        caption: 'Kanban com os chamados por status, setor e prioridade.'
      },
      {
        src: '/assets/cases/case-flow-chatbot.webp',
        alt: 'Chatbot do Case Flow transformando uma mensagem em um resumo de chamado com título, descrição, departamento TI e prioridade alta.',
        caption: 'O chatbot transforma a mensagem em um chamado e pede confirmação. A análise da IA neste print é de exemplo.'
      }
    ],
    architecture: {
      alt: 'Arquitetura do Case Flow em cinco divisões: a equipe da empresa, o login com NextAuth, as telas de chatbot, kanban e conhecimento, as API Routes e, por fim, a Abacus.AI e o PostgreSQL com Prisma.',
      caption:
        'A IA só lê a conversa e sugere os campos. Quem cria e guarda o chamado é a API, no mesmo banco que alimenta o quadro e os artigos.',
      steps: [
        'A pessoa conta o problema no chatbot.',
        'A conversa vai para a rota que cria o chamado.',
        'A Abacus.AI sugere título, categoria e prioridade.',
        'A API grava o chamado e o primeiro comentário.',
        'A rota de chamados lê o banco.',
        'O chamado aparece no Kanban para a equipe.'
      ]
    },
    points: [
      {
        title: 'Onde a IA entra',
        body: 'A IA transforma texto livre em dados que o time consegue usar.'
      },
      {
        title: 'Responsabilidade por setor',
        body: 'Papéis e categorias deixam claro quem pode ver, assumir e resolver cada demanda.'
      },
      {
        title: 'Atendimento fechado',
        body: 'Ticket, comentários, status, Kanban e histórico ficam no mesmo fluxo.'
      }
    ],
    code: [
      {
        file: 'schema.prisma',
        lang: 'Prisma',
        code: `model Ticket {
  id          String         @id @default(cuid())
  title       String
  description String         @db.Text
  category    TicketCategory
  status      TicketStatus   @default(NEW)
  priority    Priority       @default(MEDIUM)
  createdBy   String
  assignedTo  String?
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt

  creator     User           @relation("CreatedTickets", fields: [createdBy], references: [id])
  assignee    User?          @relation("AssignedTickets", fields: [assignedTo], references: [id])
  comments    Comment[]
}

enum UserRole {
  ADM
  TI
  SAC
  FINANCEIRO
}

enum TicketStatus {
  NEW
  IN_PROGRESS
  FINISHED
  RETURNED
}`
      },
      {
        file: 'analyze-intent/route.ts',
        lang: 'TypeScript',
        code: `export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message } = await request.json();
    const isTicketRequest = detectTicketIntent(message);

    return Response.json({ isTicketRequest, message });
  } catch (error) {
    console.error("Intent analysis error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

function detectTicketIntent(message: string): boolean {
  const ticketPhrases = ["abrir um chamado", "criar um chamado", "abrir um ticket"];
  return ticketPhrases.some((phrase) => message.toLowerCase().includes(phrase));
}`
      },
      {
        file: 'auth.ts',
        lang: 'TypeScript',
        code: `export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user) return null;

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
        if (!isPasswordValid) return null;

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
  },
};`
      }
    ],
    closing:
      'A IA entende a intenção, organiza a demanda e manda o chamado para o fluxo de suporte com a estrutura que o time precisa.'
  },
  {
    slug: 'dev-roast',
    name: 'Dev-roast',
    context: 'AI code review',
    headline: 'Revisão de código com IA que termina numa página fácil de compartilhar.',
    summary:
      'O usuário cola um snippet e recebe crítica técnica, score, veredito, sugestões e uma página de resultado. Por baixo, server-first: tRPC, Drizzle, Server Components e syntax highlight feito no servidor.',
    readings: [
      { label: 'render', value: 'server-first' },
      { label: 'tipos', value: 'Drizzle → tRPC → React' },
      { label: 'highlight', value: 'Shiki no servidor' },
      { label: 'saída', value: 'página compartilhável + OG' }
    ],
    stack: ['Next.js 16', 'React 19', 'tRPC', 'TanStack Query', 'Drizzle', 'Tailwind v4', 'Gemini'],
    links: [{ label: 'Repositório', href: 'https://github.com/Luizfbm/Dev-roast' }],
    story:
      'O Dev-roast parte de colar um trecho de código. O tom é de roast, e o produto entrega análise, pontuação, veredito, sugestões e uma página final que funciona como conteúdo compartilhável.',
    video: {
      src: '/assets/cases/dev-roast-demo.mp4',
      poster: '/assets/cases/dev-roast-demo-poster.webp',
      label:
        'Vídeo do Dev-roast: uma função com três ifs aninhados é colada no editor, o botão roast my code é clicado e aparece a nota 2.4 de 10, a frase do roast, a análise e a correção sugerida.',
      caption:
        'Colo o código, peço o roast e sai nota, análise e uma versão melhor. O app está rodando local, e a análise da IA neste vídeo é de exemplo.'
    },
    screens: [
      {
        src: '/assets/cases/dev-roast-editor.webp',
        alt: 'Tela inicial do Dev-roast com o editor de código, o modo roast ligado e o botão roast my code.',
        caption: 'O editor de entrada, com detecção de linguagem e o modo roast.'
      },
      {
        src: '/assets/cases/dev-roast-compartilhar.webp',
        alt: 'Imagem de compartilhamento de um roast: nota 1.8 de 10, veredito needs serious help e a frase do roast.',
        caption: 'A imagem gerada para compartilhar o resultado. Roast de exemplo.'
      },
      {
        src: '/assets/cases/dev-roast-leaderboard.webp',
        alt: 'Shame Leaderboard do Dev-roast listando os códigos com as piores notas e o trecho de cada um.',
        caption: 'O leaderboard com os piores códigos, renderizados com Shiki no servidor.'
      }
    ],
    architecture: {
      alt: 'Arquitetura do Dev-roast em três divisões: navegador com editor, resultado e link compartilhado, servidor Next.js 16 com tRPC, Server Components e imagem de prévia, e por fim o Gemini e o PostgreSQL com Drizzle.',
      caption:
        'Só o envio do código passa por HTTP. Para ler, os Server Components chamam o mesmo router direto no servidor.',
      steps: [
        'O editor envia o código, a linguagem e o tom.',
        'O roast.create monta o pedido para o Gemini.',
        'O Gemini devolve nota, críticas e correção.',
        'O roast e cada ponto da análise são gravados juntos.',
        'Os Server Components leem o banco pelo tRPC.',
        'A página do resultado chega pronta ao navegador.'
      ]
    },
    points: [
      {
        title: 'Tom que chama atenção',
        body: 'O roast dá um tom à análise para o resultado ser mais fácil de lembrar.'
      },
      {
        title: 'Stack recente',
        body: 'Next.js 16, React 19, tRPC, TanStack Query, Drizzle e Tailwind v4.'
      },
      {
        title: 'Menos peso no cliente',
        body: 'Server Components, prefetch com hidratação e Shiki no servidor reduzem o trabalho do browser.'
      }
    ],
    code: [
      {
        file: 'server.tsx',
        lang: 'TypeScript',
        code: `import "server-only";

import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { cache } from "react";

export const getQueryClient = cache(makeQueryClient);

export const trpc = createTRPCOptionsProxy({
  ctx: createTRPCContext,
  router: appRouter,
  queryClient: getQueryClient,
});

export const caller = appRouter.createCaller(createTRPCContext);

export function HydrateClient({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}

export function prefetch<T extends ReturnType<TRPCQueryOptions<any>>>(queryOptions: T) {
  const queryClient = getQueryClient();
  if (queryOptions.queryKey[1]?.type === "infinite") {
    return queryClient.prefetchInfiniteQuery(queryOptions as any);
  }
  return queryClient.prefetchQuery(queryOptions);
}`
      },
      {
        file: 'roast.ts',
        lang: 'TypeScript',
        code: `create: baseProcedure
  .input(z.object({ code: z.string().min(1), language: z.string(), roastMode: z.boolean() }))
  .mutation(async ({ ctx, input }) => {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const result = await model.generateContent(prompt);
    const data = JSON.parse(result.response.text());

    const [roast] = await ctx.db.transaction(async (tx) => {
      const [insertedRoast] = await tx
        .insert(roasts)
        .values({
          code: input.code,
          language: input.language,
          lineCount: input.code.split("\\n").length,
          score: data.score,
          verdict: data.verdict,
          roastQuote: data.roastQuote,
          suggestedFix: data.suggestedFix,
        })
        .returning();

      if (data.analysisItems?.length > 0) {
        await tx.insert(analysisItems).values(
          data.analysisItems.map((item, index) => ({
            roastId: insertedRoast.id,
            severity: item.severity,
            title: item.title,
            description: item.description,
            order: index,
          })),
        );
      }

      return [insertedRoast];
    });

    return { id: roast.id };
  }),`
      },
      {
        file: 'code-block.tsx',
        lang: 'TypeScript',
        code: `/** Server Component: syntax highlighting com zero bundle no client. */
export async function CodeBlockContent({ code, lang = "typescript", className }: Props) {
  "use cache";

  const html = await codeToHtml(code, { lang, theme: "vesper" });
  const linesCount = code.trim().split("\\n").length;

  return (
    <div className={body({ className })}>
      <div className={lineNumbers()}>
        {Array.from({ length: linesCount }).map((_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div className={contentStyle()} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}`
      }
    ],
    closing:
      'IA para revisar código, página compartilhável na saída e arquitetura server-first por baixo.'
  }
];

function translate(study: CaseStudy): CaseStudy {
  const text = casesEn[study.slug];
  if (!text) return study;
  return {
    ...study,
    context: text.context,
    headline: text.headline,
    summary: text.summary,
    readings: text.readings,
    challenge: text.challenge ?? study.challenge,
    story: text.story,
    glossary: text.glossary ?? study.glossary,
    screensNote: text.screensNote ?? study.screensNote,
    video: study.video && { ...study.video, ...text.video },
    points: text.points,
    closing: text.closing,
    links: study.links.map((link) => (link.label === 'Repositório' ? { ...link, label: text.repoLabel } : link)),
    screens: study.screens?.map((screen, index) => ({ ...screen, ...text.screens?.[index] })),
    architecture: text.architecture
  };
}

const casesByLocale: Record<Locale, CaseStudy[]> = { pt: cases, en: cases.map(translate) };

export function getCases(locale: Locale): CaseStudy[] {
  return casesByLocale[locale];
}

/** Slugs antigos que já circularam em links; a página do case redireciona para o atual. */
const renamedSlugs: Record<string, string> = { 'terminators-lunar': 'nasa-space-apps-2026' };

export function renamedSlug(slug: string | undefined): string | undefined {
  return slug ? renamedSlugs[slug] : undefined;
}

export function findCase(slug: string | undefined, locale: Locale): CaseStudy | undefined {
  return casesByLocale[locale].find((item) => item.slug === slug);
}

const fixaByLocale: Record<Locale, CaseStudy> = { pt: fixa, en: translate(fixa) };

/** O case técnico do Fixa, que aparece em "Como construí" na página do produto. */
export function getFixaCase(locale: Locale): CaseStudy {
  return fixaByLocale[locale];
}

/**
 * Cases que viraram produto e saíram da lista. O endereço antigo leva à página do
 * produto; em produção o `public/_redirects` já responde 301 antes do app carregar.
 */
const movedToProduct: Record<string, string> = { fixa: '/fixa' };

export function productPathFor(slug: string | undefined): string | undefined {
  return slug ? movedToProduct[slug] : undefined;
}
