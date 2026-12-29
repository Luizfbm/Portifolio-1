"""As seis arquiteturas, lidas de cima para baixo. Textos em (português, inglês).

zona:  (nome, [linhas]) e cada linha é uma lista de nós; o nome pode trazer uma versão curta, para o celular
nó:    id, coluna (0 a 2), largura em colunas, ícones, título, apoio
seta:  de, para, e o que for preciso de: n (passo do caminho principal), r (rótulo), fundo (em segundo plano),
       sai/chega (desvio em colunas do ponto de saída e de chegada)
trilho: (da zona, para a zona, rótulo), uma seta que corre pela lateral
"""


def no(id, col, ic, t, s, larg=1):
    return dict(id=id, col=col, larg=larg, ic=ic.split(), t=t, s=s)


def seta(de, para, n=0, r=None, fundo=False, sai=0, chega=0):
    return dict(de=de, para=para, n=n, r=r, fundo=fundo, sai=sai, chega=chega)


PROJETOS = {
    'chrono-crash': dict(
        zonas=[
            (('Navegador', 'Browser'), [[no('tela', 0, 'react vite', ('Tela do jogo', 'Game screen'), ('React e Vite. Mostra a rodada ao vivo', 'React and Vite. Shows the round live'), 3)]]),
            (('Entrada', 'Entry'), [[
                no('kong', 0, 'kong', ('Kong', 'Kong'), ('gateway: rotas e limite de pedidos', 'gateway: routes and rate limit')),
                no('keycloak', 2, 'keycloak', ('Keycloak', 'Keycloak'), ('faz o login e emite o token', 'signs people in, issues the token'))]]),
            (('Serviços', 'Services'), [[
                no('game', 0, 'nestjs', ('Game', 'Game'), ('rodadas, apostas e saque', 'rounds, bets and cash out')),
                no('rabbit', 1, 'rabbitmq', ('RabbitMQ', 'RabbitMQ'), ('fila de débito e crédito', 'debit and credit queue')),
                no('wallet', 2, 'nestjs', ('Wallet', 'Wallet'), ('saldo, em centavos', 'balance, in cents'))]]),
            (('Dados', 'Data'), [[
                no('pggame', 0, 'postgres', ('Banco do jogo', 'Game database'), ('aposta e comando pendente', 'bet and pending command')),
                no('pgwallet', 2, 'postgres', ('Banco da carteira', 'Wallet database'), ('saldo e comandos já feitos', 'balance and handled commands'))]]),
            (('Observabilidade', 'Observability'), [[
                no('traces', 0, 'otel jaeger', ('OpenTelemetry', 'OpenTelemetry'), ('leva os traces ao Jaeger', 'sends the traces to Jaeger')),
                no('prom', 1, 'prometheus', ('Prometheus', 'Prometheus'), ('coleta as métricas', 'collects the metrics')),
                no('grafana', 2, 'grafana', ('Grafana', 'Grafana'), ('painéis da operação', 'operation dashboards'))]]),
        ],
        setas=[
            seta('tela', 'kong', 1, ('a aposta', 'the bet'), sai=-1.12, chega=-0.12),
            seta('kong', 'tela', r=('ao vivo, por Socket.IO', 'live, over Socket.IO'), sai=0.2, chega=-0.8, fundo=True),
            seta('tela', 'keycloak', r=('login', 'login'), sai=1),
            seta('kong', 'game', 2),
            seta('keycloak', 'wallet', r=('chaves do token', 'token keys'), fundo=True, sai=0.12, chega=0.12),
            seta('keycloak', 'game', fundo=True, sai=-0.2, chega=0.26),
            seta('game', 'pggame', 3, ('registra', 'records')),
            seta('game', 'rabbit', 4),
            seta('rabbit', 'wallet', 5),
            seta('wallet', 'pgwallet', 6, ('desconta uma vez só', 'charges only once')),
            seta('prom', 'grafana'),
        ],
        trilho=(2, 4, ('métricas e traces', 'metrics and traces')),
    ),
    'nasa-space-apps-2026': dict(
        zonas=[
            (('Navegador', 'Browser'), [[no('tela', 0, 'react three', ('Globo, mapa e vista do chão', 'Globe, map and ground view'), ('React e Three.js. A pergunta inteira cabe no link', 'React and Three.js. The whole query fits in the link'), 3)]]),
            (('Entrada, na VPS', 'Entry, on the VPS', ('Entrada', 'Entry')), [[
                no('tunel', 0, 'cloudflare', ('Cloudflare Tunnel', 'Cloudflare Tunnel'), ('sem porta aberta', 'no open port')),
                no('caddy', 1, 'caddy', ('Caddy', 'Caddy'), ('entrega o site e chama a API', 'serves the site, calls the API'))]]),
            (('API', 'API'), [[
                no('assistente', 0, 'faisca openrouter', ('Assistente', 'Assistant'), ('LLM pelo OpenRouter', 'LLM through OpenRouter')),
                no('rotas', 1, 'fastapi', ('FastAPI', 'FastAPI'), ('rotas do contrato OpenAPI', 'OpenAPI contract routes')),
                no('fila', 2, 'fila', ('Fila e cache', 'Queue and cache'), ('4 cálculos por vez', '4 runs at a time'))]]),
            (('Motor em Python', 'Python engine', ('Motor', 'Engine')), [[
                no('efem', 0, 'sol python', ('Efemérides', 'Ephemerides'), ('Sol e Terra a cada 15 min', 'Sun and Earth every 15 min')),
                no('compara', 1, 'comparar numpy', ('Comparação', 'Comparison'), ('o que some, quando e atrás de quê', 'what sets, when, behind what')),
                no('horizonte', 2, 'montanha numpy', ('Horizonte', 'Horizon'), ('720 raios sobre o relevo', '720 rays over the terrain'))]]),
            (('Dados abertos', 'Open data', ('Dados', 'Data')), [[
                no('spice', 0, 'nasa', ('SPICE e DE440', 'SPICE and DE440'), ('posição dos astros', 'positions in the sky')),
                no('nomes', 1, 'mapa', ('Nomes da IAU', 'IAU names'), ('crateras e montes', 'craters and mountains')),
                no('lola', 2, 'nasa', ('Relevo do LOLA', 'LOLA terrain'), ('de 20 a 240 m por pixel', '20 to 240 m per pixel'))]]),
        ],
        setas=[
            seta('tela', 'tunel', 1, ('a pergunta', 'the query'), sai=-1),
            seta('tunel', 'caddy', 2),
            seta('caddy', 'rotas', 3),
            seta('assistente', 'rotas'),
            seta('rotas', 'fila', 4),
            seta('fila', 'compara', 5, chega=0.22),
            seta('efem', 'compara'),
            seta('horizonte', 'compara'),
            seta('compara', 'rotas', 6, ('a resposta', 'the answer'), sai=-0.22, chega=-0.22),
            seta('spice', 'efem'),
            seta('nomes', 'compara'),
            seta('lola', 'horizonte'),
        ],
    ),
    'iaejovem': dict(
        zonas=[
            (('Quem usa', 'Who uses it'), [[
                no('aluno', 0, 'aluno', ('Aluno', 'Student'), ('conversa e junta pontos', 'talks and earns points')),
                no('prof', 1, 'professor', ('Professor', 'Teacher'), ('acompanha a turma', 'follows the class')),
                no('adm', 2, 'admin', ('Administração', 'Admin'), ('cuida da escola', 'runs the school'))]]),
            (('Porta de entrada', 'Front door', ('Entrada', 'Entry')), [[no('porta', 0, 'next porta', ('Login e middleware', 'Login and middleware'), ('NextAuth. Cada papel só entra no seu painel', 'NextAuth. Each role only gets into its own dashboard'), 3)]]),
            (('Painéis em Next.js', 'Next.js dashboards', ('Painéis', 'Dashboards')), [[
                no('paluno', 0, 'chat react', ('Painel do aluno', 'Student'), ('conversa com a Ayla', 'talks to Ayla')),
                no('pprof', 1, 'painel react', ('Painel do professor', 'Teacher'), ('sinais, nunca a conversa', 'signals, never the chat')),
                no('padm', 2, 'painel react', ('Painel da gestão', 'Admin'), ('pontos e auditoria', 'points and audit'))]]),
            (('API Routes', 'API Routes'), [[
                no('chat', 0, 'next', ('Chat', 'Chat'), ('responde aos poucos, em stream', 'streams the reply')),
                no('score', 1, 'coracao', ('Fim da conversa', 'End of chat'), ('nota de 0 a 10 por palavras, sem IA', '0 to 10 score from words, no AI')),
                no('gestao', 2, 'next', ('Gestão', 'Management'), ('ajustes, arquivo e registros', 'adjustments, archive and logs'))]]),
            (('IA externa e dados', 'External AI and data', ('IA e dados', 'AI and data')), [[
                no('abacus', 0, 'robo', ('Abacus.AI', 'Abacus.AI'), ('escreve as falas da Ayla', "writes Ayla's lines")),
                no('banco', 1, 'postgres prisma', ('PostgreSQL com Prisma', 'PostgreSQL with Prisma'), ('usuários, notas, pontos e registros', 'users, scores, points and logs'), 2)]]),
        ],
        setas=[
            seta('aluno', 'porta', 1, chega=-1),
            seta('prof', 'porta'),
            seta('adm', 'porta', chega=1),
            seta('porta', 'paluno', 2, sai=-1),
            seta('porta', 'pprof'),
            seta('porta', 'padm', sai=1),
            seta('paluno', 'chat', 3, ('a mensagem', 'the message'), sai=-0.2, chega=-0.2),
            seta('chat', 'abacus', 4),
            seta('paluno', 'score', 5, sai=0.25, chega=-0.22),
            seta('score', 'banco', 6, chega=-0.5),
            seta('padm', 'gestao'),
            seta('gestao', 'banco', chega=0.5),
        ],
    ),
    'case-flow': dict(
        zonas=[
            (('Quem usa', 'Who uses it'), [[no('equipe', 0, 'equipe', ('Equipe da empresa', 'Company team'), ('Admin, TI, SAC e Financeiro', 'Admin, IT, Support and Finance'), 3)]]),
            (('Porta de entrada', 'Front door', ('Entrada', 'Entry')), [[no('porta', 0, 'next porta', ('NextAuth', 'NextAuth'), ('login por senha. Toda rota confere a sessão', 'password login. Every route checks the session'), 3)]]),
            (('Telas em Next.js', 'Next.js screens', ('Telas', 'Screens')), [[
                no('bot', 0, 'chat react', ('Chatbot', 'Chatbot'), ('a pessoa conta o problema', 'people explain the problem')),
                no('kanban', 1, 'quadro react', ('Kanban', 'Kanban'), ('quatro colunas de status', 'four status columns')),
                no('base', 2, 'livro react', ('Conhecimento', 'Knowledge'), ('artigos de ajuda', 'help articles'))]]),
            (('API Routes', 'API Routes'), [[
                no('criar', 0, 'ticket next', ('Criar chamado', 'Create ticket'), ('lê a conversa e monta o resumo', 'reads the chat, drafts the ticket')),
                no('chamados', 1, 'next', ('Chamados', 'Tickets'), ('status e comentários', 'status and comments')),
                no('artigos', 2, 'next', ('Artigos', 'Articles'), ('busca e edição', 'search and editing'))]]),
            (('IA externa e dados', 'External AI and data', ('IA e dados', 'AI and data')), [[
                no('abacus', 0, 'robo', ('Abacus.AI', 'Abacus.AI'), ('sugere título, categoria e prioridade', 'suggests title, category, priority')),
                no('banco', 1, 'postgres prisma', ('PostgreSQL com Prisma', 'PostgreSQL with Prisma'), ('chamados, comentários, artigos e usuários', 'tickets, comments, articles and users'), 2)]]),
        ],
        setas=[
            seta('equipe', 'porta'),
            seta('porta', 'bot', 1, ('conta o problema', 'explains the problem'), sai=-1),
            seta('porta', 'kanban'),
            seta('porta', 'base', sai=1),
            seta('bot', 'criar', 2),
            seta('criar', 'abacus', 3, sai=-0.2, chega=-0.2),
            seta('criar', 'banco', 4, sai=0.25, chega=-0.72),
            seta('banco', 'chamados', 5, sai=-0.5),
            seta('chamados', 'kanban', 6, ('aparece no quadro', 'shows on the board')),
            seta('base', 'artigos'),
            seta('artigos', 'banco', chega=0.5),
        ],
    ),
    'dev-roast': dict(
        zonas=[
            (('Navegador', 'Browser'), [[
                no('editor', 0, 'codigo react', ('Editor', 'Editor'), ('código, linguagem e tom', 'code, language and tone')),
                no('result', 1, 'medalha react', ('Resultado e ranking', 'Result and ranking'), ('nota, veredito e os piores', 'score, verdict and the worst')),
                no('link', 2, 'link', ('Link compartilhado', 'Shared link'), ('a prévia nas redes', 'the social preview'))]]),
            (('Servidor Next.js 16', 'Next.js 16 server', ('Servidor', 'Server')), [[
                no('criar', 0, 'trpc', ('roast.create', 'roast.create'), ('confere o pedido e chama a IA', 'checks the request, calls the AI')),
                no('server', 1, 'next', ('Server Components', 'Server Components'), ('leem pelo tRPC, sem HTTP', 'read through tRPC, no HTTP')),
                no('og', 2, 'imagem next', ('Imagem de prévia', 'Preview image'), ('desenhada na hora', 'drawn on the fly'))]]),
            (('IA e dados', 'AI and data'), [[
                no('gemini', 0, 'gemini', ('Gemini', 'Gemini'), ('nota, críticas e correção', 'score, critique and fix')),
                no('banco', 1, 'postgres drizzle', ('PostgreSQL com Drizzle', 'PostgreSQL with Drizzle'), ('o roast e cada ponto da análise', 'the roast and each finding'), 2)]]),
        ],
        setas=[
            seta('editor', 'criar', 1, ('o código', 'the code')),
            seta('criar', 'gemini', 2, sai=-0.2, chega=-0.2),
            seta('gemini', 'criar', 3, sai=0.05, chega=0.05),
            seta('criar', 'banco', 4, sai=0.32, chega=-0.72),
            seta('banco', 'server', 5, sai=-0.5),
            seta('server', 'result', 6, ('a página pronta', 'the finished page')),
            seta('banco', 'og', sai=0.5),
            seta('og', 'link'),
        ],
    ),
    'fixa': dict(
        zonas=[
            (('Quem conversa com o servidor', 'Who talks to the server'), [[
                no('app', 0, 'react', ('App no iPhone', 'iPhone app'), ('PWA: envia, aprova e revisa', 'PWA: upload, approve, review')),
                no('idb', 1, 'banco', ('IndexedDB', 'IndexedDB'), ('o estudo no aparelho, sem rede', 'studying on the device, offline')),
                no('claude', 2, 'claude', ('Claude', 'Claude'), ('com a minha autorização', 'with my authorization'))]]),
            (('Servidor Hono, na VPS', 'Hono server, on the VPS', ('Servidor', 'Server')), [
                [no('api', 0, 'hono cloudflare', ('API', 'API'), ('login, e o original vai para o R2', 'sign-in, and originals go to R2')),
                 no('sync', 1, 'sync', ('Sincronização', 'Sync'), ('só o que mudou desde a última', 'only what changed since last time')),
                 no('mcp', 2, 'mcp', ('MCP', 'MCP'), ('21 ferramentas, com OAuth 2.1', '21 tools, with OAuth 2.1'))],
                [no('gera', 0, 'faisca', ('Geração', 'Generation'), ('uma fonte por chamada, e valida o que volta', 'one source per call, then validates'))]]),
            (('IA e dados', 'AI and data'), [[
                no('llm', 0, 'openrouter', ('OpenRouter', 'OpenRouter'), ('não guarda nem treina', 'no storage, no training')),
                no('sqlite', 1, 'sqlite', ('SQLite', 'SQLite'), ('a cópia oficial', 'the official copy')),
                no('drive', 2, 'drive', ('Google Drive', 'Google Drive'), ('backup de todo dia', 'daily backup'))]]),
            (('Nos dois lados', 'On both sides'), [[no('dominio', 0, 'ts', ('Motor de estudo', 'Study engine'), ('FSRS e as regras dos itens: o mesmo módulo no aparelho e no servidor', 'FSRS and the item rules: the same module on the device and on the server'), 3)]]),
        ],
        setas=[
            seta('app', 'idb'),
            seta('app', 'api', 1, ('sobe a fonte', 'uploads a source')),
            seta('api', 'gera', 2),
            seta('gera', 'llm', 3, sai=-0.2, chega=-0.2),
            seta('gera', 'sqlite', 4, sai=0.25, chega=-0.25),
            seta('sqlite', 'sync', 5),
            seta('sync', 'idb', 6, ('chega ao aparelho', 'reaches the device')),
            seta('claude', 'mcp'),
            seta('mcp', 'sqlite', chega=0.25),
            seta('sqlite', 'drive', fundo=True),
        ],
    ),
}
