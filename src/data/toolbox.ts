import { useLocale, type Locale } from '../lib/locale';

/** Ícones disponíveis para os itens do bloco "o que ela entrega". */
export type OutcomeIcon = 'ticket-check' | 'ticket' | 'ticket-x' | 'shield-check' | 'shield-alert' | 'shield-x';

export type Tool = {
  /** Vira o endereço da página: /toolbox/<slug>. */
  slug: string;
  /** Skill, MCP ou o que mais entrar na caixa. Aparece como etiqueta. */
  kind: string;
  name: string;
  pitch: string;
  input: string;
  output: string;
  /** O que a ferramenta devolve, item a item. Na cupons são os vereditos; num MCP, as ferramentas que ele expõe. */
  outcomes: { label: string; items: { icon?: OutcomeIcon; name: string; body: string }[] };
  limits: string;
  agents: string[];
  /** O pedido que a pessoa cola no agente para instalar. */
  install: string;
  /** Como chamar a ferramenta depois de instalada. */
  run: string;
  repo: string;
  /** Passos reais que a ferramenta segue, na ordem; viram o terminal ao lado. */
  steps: { label: string; body: string }[];
  closing: string;
  /** Quando existir, o vídeo da ferramenta rodando toma o lugar do terminal. */
  video?: { src: string; poster: string; label: string; caption: string };
};

const REPO = 'https://github.com/Luizfbm/skills/tree/main/skills/cupons';
const RUN = '/cupons https://loja.com.br/produto';

const pt: Tool[] = [
  {
    slug: 'cupons',
    kind: 'Skill',
    name: 'cupons',
    pitch: 'Procura cupons de desconto para um produto e entrega só os que têm prova de que estão valendo.',
    input: 'O link do produto numa loja brasileira.',
    output: 'Uma tabela de cupons, cada um com veredito, preço estimado e a prova.',
    outcomes: {
      label: 'Vereditos',
      items: [
        { icon: 'ticket-check', name: 'Confirmado', body: 'A própria loja liga o cupom àquele produto.' },
        {
          icon: 'ticket',
          name: 'Provável',
          body: 'A regra da loja cabe no produto e duas fontes diferentes mostram o cupom ativo nos últimos dias.'
        },
        { icon: 'ticket-x', name: 'Descartado', body: 'Todo o resto, com o motivo escrito.' }
      ]
    },
    limits:
      'Ela não testa o cupom no carrinho, não faz login e não compara lojas. A resposta avisa que o veredito vem das provas.',
    agents: ['Claude Code', 'Codex', 'Cursor', 'App Claude'],
    install: 'Instala a skill cupons de github.com/Luizfbm/skills',
    run: RUN,
    repo: REPO,
    steps: [
      { label: 'produto', body: 'loja, vendedor, preço à vista e parcelado' },
      { label: 'loja', body: 'página de cupons: ativos, encerrados e futuros' },
      { label: 'fontes', body: 'Cuponomia, Promobit, Méliuz, Pelando e matérias' },
      { label: 'triagem', body: 'sai o vencido, o de outra loja e o sem sinal recente' },
      { label: 'regras', body: 'categoria, vendedor, valor mínimo e pagamento' },
      { label: 'veredito', body: 'confirmado, provável ou descartado, com prova' }
    ],
    closing: 'Nenhum cupom foi testado no carrinho; os vereditos vêm das provas citadas.'
  },
  {
    slug: 'awesome-security',
    kind: 'Skill',
    name: 'awesome-security',
    pitch:
      'Escolhe ferramentas de segurança open source a partir da lista awesome-security e confere, antes de recomendar, se cada projeto ainda está vivo.',
    input: 'Um pedido de ferramenta de segurança: honeypot, WAF, IDS, SIEM, forense, scanner, threat intelligence e afins.',
    output:
      'As ferramentas que valem, cada uma com o link conferido na hora, o que ela faz, a situação com o último push e se veio da lista ou de fora dela.',
    outcomes: {
      label: 'Situação de cada projeto',
      items: [
        {
          icon: 'shield-check',
          name: 'Ativo',
          body: 'Teve push nos últimos dois anos e o repositório não está arquivado. Pode entrar na resposta. Em dezembro de 2026, eram só 104 dos 312 links da lista.'
        },
        {
          icon: 'shield-alert',
          name: 'Com ressalva',
          body: 'Mais de dois anos sem push (58 links) ou um site que responde sem dar para conferir a atividade (93). Antes, ela procura o sucessor ou o repositório do projeto; se citar, cita com a ressalva.'
        },
        {
          icon: 'shield-x',
          name: 'Só como aviso',
          body: 'Arquivado (21), removido (5) ou fora do ar (31). Não é recomendado; aparece como "evite X, use Y".'
        }
      ]
    },
    limits:
      'Ela não instala nem roda as ferramentas e não faz o teste de segurança por você. Ferramenta ofensiva, como scanner, exploit ou red team, só entra com contexto autorizado: pentest contratado, CTF, laboratório ou rede própria. Quando a lista não tem candidatos ativos suficientes, ela completa com outras ferramentas e marca cada uma como fora da lista.',
    agents: ['Claude Code', 'Codex'],
    install: 'Instala a skill awesome-security clonando github.com/Luizfbm/awesome-security-skill na pasta de skills',
    run: '/awesome-security honeypot para SSH',
    repo: 'https://github.com/Luizfbm/awesome-security-skill',
    steps: [
      { label: 'busca', body: 'o tema no índice de 312 links' },
      { label: 'leitura', body: 'cada candidato no catálogo original' },
      { label: 'lacunas', body: 'conta só os ativos que fazem o pedido' },
      { label: 'checagem', body: 'check-repos.sh em cada link da resposta' },
      { label: 'situação', body: 'ativo, parado, arquivado, sumiu ou fora do ar' },
      { label: 'resposta', body: 'link, o que faz, último push e origem' }
    ],
    closing: 'Todo link foi conferido agora; arquivado, removido ou fora do ar só aparece como aviso.'
  }
];

const en: Tool[] = [
  {
    ...pt[0],
    pitch: 'Looks for discount coupons for a product and returns only the ones with proof that they work today.',
    input: 'The product link from a Brazilian online store.',
    output: 'A table of coupons, each with a verdict, an estimated price and the proof.',
    outcomes: {
      label: 'Verdicts',
      items: [
        { icon: 'ticket-check', name: 'Confirmed', body: 'The store itself ties the coupon to that product.' },
        {
          icon: 'ticket',
          name: 'Likely',
          body: "The store's rule fits the product and two different sources show the coupon active in the last few days."
        },
        { icon: 'ticket-x', name: 'Discarded', body: 'Everything else, with the reason written down.' }
      ]
    },
    limits:
      'It does not test the coupon at checkout, does not log in and does not compare stores. The answer says the verdict comes from the evidence.',
    agents: ['Claude Code', 'Codex', 'Cursor', 'Claude app'],
    install: 'Install the cupons skill from github.com/Luizfbm/skills',
    steps: [
      { label: 'product', body: 'store, seller, cash and instalment price' },
      { label: 'store', body: 'coupon page: active, ended and upcoming' },
      { label: 'sources', body: 'Cuponomia, Promobit, Méliuz, Pelando and articles' },
      { label: 'triage', body: 'drops expired, other-store and stale coupons' },
      { label: 'rules', body: 'category, seller, minimum spend and payment' },
      { label: 'verdict', body: 'confirmed, likely or discarded, with proof' }
    ],
    closing: 'No coupon was tested at checkout; the verdicts come from the evidence cited.'
  },
  {
    ...pt[1],
    pitch:
      'Picks open source security tools from the awesome-security list and checks, before recommending any, whether each project is still alive.',
    input: 'A request for a security tool: honeypot, WAF, IDS, SIEM, forensics, scanner, threat intelligence and the like.',
    output:
      'The tools worth using, each with a link checked on the spot, what it does, its status with the last push and whether it came from the list or from outside it.',
    outcomes: {
      label: 'Status of each project',
      items: [
        {
          icon: 'shield-check',
          name: 'Active',
          body: 'Pushed to in the last two years and not archived. It can go into the answer. In December 2026, only 104 of the 312 links on the list were.'
        },
        {
          icon: 'shield-alert',
          name: 'With a caveat',
          body: 'More than two years without a push (58 links) or a site that responds without a way to check activity (93). It first looks for a successor or the project repository; if it cites one, it adds the caveat.'
        },
        {
          icon: 'shield-x',
          name: 'Warning only',
          body: 'Archived (21), removed (5) or offline (31). Never recommended; it shows up as "avoid X, use Y".'
        }
      ]
    },
    limits:
      'It does not install or run the tools and does not do the security testing for you. Offensive tools, such as scanners, exploits or red team kits, only come up with authorized context: a contracted pentest, a CTF, a lab or your own network. When the list lacks enough active candidates, it fills in with other tools and marks each one as outside the list.',
    install: 'Install the awesome-security skill by cloning github.com/Luizfbm/awesome-security-skill into the skills folder',
    run: '/awesome-security SSH honeypot',
    steps: [
      { label: 'search', body: 'the topic in the 312-link index' },
      { label: 'read', body: 'each candidate in the original catalog' },
      { label: 'gaps', body: 'counts only active tools that do the job' },
      { label: 'check', body: 'check-repos.sh on every link in the answer' },
      { label: 'status', body: 'active, stale, archived, gone or offline' },
      { label: 'answer', body: 'link, what it does, last push and origin' }
    ],
    closing: 'Every link was checked just now; archived, removed or offline tools only appear as warnings.'
  }
];

const toolsByLocale: Record<Locale, Tool[]> = { pt, en };

export function getTools(locale: Locale): Tool[] {
  return toolsByLocale[locale];
}

export function findTool(slug: string | undefined, locale: Locale): Tool | undefined {
  return toolsByLocale[locale].find((tool) => tool.slug === slug);
}

export function useToolbox(): Tool[] {
  return toolsByLocale[useLocale()];
}
