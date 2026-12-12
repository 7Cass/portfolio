/**
 * Todo o texto do site, nas duas línguas.
 *
 * Os componentes não têm copy própria: para mudar uma frase, mude aqui. O que
 * não depende de língua (e-mail, links, stack, anos) fica fora de `copy`.
 */

export type Locale = "pt" | "en"

export const locales: Record<
  Locale,
  { path: string; htmlLang: string; label: string; ogLocale: string }
> = {
  pt: { path: "/", htmlLang: "pt-BR", label: "PT", ogLocale: "pt_BR" },
  en: { path: "/en", htmlLang: "en", label: "EN", ogLocale: "en_US" },
}

export const profile = {
  name: "João Pedro Arruda",
  email: "jaaopbr@gmail.com",
  github: "https://github.com/7Cass",
  linkedin: "https://www.linkedin.com/in/jparruda",
  since: 2021,
} as const

type L<T = string> = Record<Locale, T>

export interface Project {
  slug: string
  /** Nome curto, o que aparece gigante na lista. */
  name: string
  year: number
  kind: L
  /** Uma frase. O resto está no repositório. */
  summary: L
  stack: string[]
  repo: string
  live?: string
}

/**
 * Escritos a partir do README de cada repositório. Ordem: o que melhor mostra
 * o tipo de trabalho que eu quero receber vem primeiro.
 */
export const projects: Project[] = [
  {
    slug: "hockpay",
    name: "HockPay",
    year: 2026,
    kind: { pt: "Plataforma de pagamentos", en: "Payments platform" },
    summary: {
      pt: "Plataforma Pix simulada para quem desenvolve: API idempotente, webhooks por outbox, ledger e console de operação.",
      en: "A simulated Pix platform for developers: idempotent API, outbox webhooks, a ledger and an operator console.",
    },
    stack: ["NestJS", "BullMQ", "Redis", "PostgreSQL", "Prisma", "Angular", "Next.js", "Turborepo"],
    repo: "https://github.com/7Cass/HockPay",
  },
  {
    slug: "slopwatch",
    name: "Slopwatch",
    year: 2026,
    kind: { pt: "Observabilidade de agentes de IA", en: "AI agent observability" },
    summary: {
      pt: "Observabilidade local para agentes de código: infere o que está ativo, bloqueado, com falha ou concluído — sem tocar na fonte.",
      en: "Local observability for coding agents: it infers what is active, blocked, failed or done — without touching the source.",
    },
    stack: ["Bun", "Hono", "Drizzle", "PostgreSQL", "React", "Vite"],
    repo: "https://github.com/7Cass/slopwatch",
  },
  {
    slug: "worldbuilding",
    name: "Worldbuilding",
    year: 2026,
    kind: { pt: "Ferramenta de escrita", en: "Writing tool" },
    summary: {
      pt: "Um cânone de ficção que mora no Notion, com um Postgres ao lado guardando só o estado derivado.",
      en: "A fiction canon that lives in Notion, with a Postgres sidecar keeping only derived state.",
    },
    stack: ["Next.js", "Notion API", "Drizzle", "PostgreSQL", "Docker"],
    repo: "https://github.com/7Cass/worldbuilding-companion",
  },
  {
    slug: "wisp",
    name: "Wisp",
    year: 2025,
    kind: { pt: "Engine de simulação", en: "Simulation engine" },
    summary: {
      pt: "Mini-engine de simulação em ECS, com mundo procedural determinístico — desenhada em ASCII, no terminal.",
      en: "An ECS simulation mini-engine with a deterministic procedural world — drawn in ASCII, in the terminal.",
    },
    stack: ["TypeScript", "Node.js", "ECS"],
    repo: "https://github.com/7Cass/Wisp",
  },
  {
    slug: "fleo",
    name: "Fleo",
    year: 2025,
    kind: { pt: "CRM / ERP white label", en: "White-label CRM / ERP" },
    summary: {
      pt: "CRM/ERP white label: troca de marca sem trocar de código.",
      en: "A white-label CRM/ERP: change the brand without changing the code.",
    },
    stack: ["Next.js", "React", "Radix UI", "Tailwind", "Zod", "Zustand"],
    repo: "https://github.com/7Cass/Fleo",
    live: "https://fleo-nu.vercel.app",
  },
  {
    slug: "athenalinks",
    name: "AthenaLinks",
    year: 2025,
    kind: { pt: "Encurtador com analytics", en: "Link analytics" },
    summary: {
      pt: "Encurtador de links com analytics, templates de redirecionamento e planos pagos.",
      en: "A link shortener with analytics, redirect templates and paid plans.",
    },
    stack: ["Next.js", "Prisma", "PostgreSQL", "NextAuth", "Stripe"],
    repo: "https://github.com/7Cass/AthenaLinks",
  },
]

export interface Job {
  period: string
  company: string
  role: L
}

/**
 * Júnior e pleno na mesma empresa como duas entradas, de propósito: separadas
 * elas mostram a progressão que uma linha só esconderia.
 */
export const journey: Job[] = [
  {
    period: "2025 — ",
    company: "CIPA Participações e Administração",
    role: { pt: "Desenvolvedor Fullstack Pleno", en: "Mid-level Fullstack Developer" },
  },
  {
    period: "2021 — 2025",
    company: "CIPA Participações e Administração",
    role: { pt: "Desenvolvedor Fullstack Júnior", en: "Junior Fullstack Developer" },
  },
  {
    period: "2021",
    company: "Kenzie Academy",
    role: { pt: "Peer Coach", en: "Peer Coach" },
  },
]

/**
 * As versões antigas do site, na Lixeira. Cada uma é um branch do repositório:
 * "restaurar" abre o código daquela época.
 */
export const oldVersions = [
  { file: "portfolio-v1", year: 2023, branch: "v1" },
  { file: "portfolio-v2", year: 2024, branch: "v2" },
  { file: "tipografia-cinetica", year: 2026, branch: "redesign/kinetic" },
] as const

export const repoUrl = "https://github.com/7Cass/portfolio"

/** Uma resposta pronta do MSN: as palavras que a disparam e o que o João diz. */
export interface MsnReply {
  /** Palavras inteiras; `projet*` casa com o começo; com espaço, casa a frase. */
  keys: string[]
  text: string
  /** Um link no fim da fala: abre um app do desktop ou um site. */
  link?: { label: string; app?: "projects" | "journey" | "pinball"; href?: string }
}

/**
 * Os textos soltos, por língua. A página é um desktop: quase todo texto é
 * nome de janela, de ícone ou de botão. Pouco texto continua sendo regra —
 * o que puder ser gesto (abrir, arrastar, clicar no relógio) é gesto.
 */
const pt = {
  meta: {
    title: "João Pedro Arruda — Desenvolvedor Fullstack",
    description:
      "Desenvolvedor fullstack em São Paulo. Construo produto sob medida — web, sistemas e IA aplicada — para operações que ainda fazem tudo na mão.",
  },
  skip: "Pular para a área de trabalho",
  os: { name: "JP XP", edition: "Edição Fullstack" },
  boot: { skip: "Pular", copyright: "© 2026 João Pedro Arruda" },
  welcome: {
    begin: "Para começar, clique no seu nome de usuário",
    guest: "Visitante",
    owner: "João Pedro",
    ownerRole: "Desenvolvedor fullstack",
    password: "Senha",
    hint: "Dica de senha: me mande um e-mail.",
    turnOff: "Desligar o computador",
    loading: "Bem-vindo",
  },
  start: {
    button: "Iniciar",
    allPrograms: "Todos os programas",
    logOff: "Fazer logoff",
    turnOff: "Desligar o computador",
    language: "Read in English",
    internet: "Internet",
    email: "E-mail",
    recent: "Documentos recentes",
    computer: "Meu computador",
    control: "Painel de controle",
    network: "Meus locais de rede",
    run: "Executar...",
    accessories: "Acessórios",
    games: "Jogos",
    projects: "Projetos",
  },
  run: {
    title: "Executar",
    prompt: "Digite o nome de um programa, pasta, documento ou recurso da Internet e o JP XP o abrirá para você.",
    open: "Abrir:",
    ok: "OK",
    cancel: "Cancelar",
    notFound: (name: string) =>
      `O JP XP não pode encontrar '${name}'. Verifique se o nome foi digitado corretamente e tente novamente.`,
  },
  pinball: {
    start: "ESPACO PARA JOGAR",
    ball: "BOLA",
    over: "FIM DE JOGO",
    best: "RECORDE",
    paused: "PAUSA",
    drain: "BOLA PERDIDA",
    saved: "BOLA SALVA",
    lanes: "SHIP IT",
    targets: "ALVOS",
    extra: "BOLA EXTRA",
    keys: "Z  /  M  ·  ESPACO",
    game: "Jogo",
    newGame: "Novo jogo",
    exit: "Sair",
  },
  bughunt: {
    game: "Jogo",
    newGame: "Novo",
    easy: "Iniciante",
    medium: "Intermediário",
    hard: "Avançado",
    marks: "Marcas (?)",
    exit: "Sair",
    left: "Bugs restantes",
    time: "Tempo",
    reset: "Novo jogo",
    best: "Recorde",
    board: "Código com bugs. Clique para abrir; clique direito ou toque longo para marcar.",
    cell: (row: number, col: number, state: string) => `Linha ${row}, coluna ${col}: ${state}`,
    closed: "fechada",
    marked: "breakpoint",
    question: "dúvida",
    empty: "vazia",
    bug: "bug",
  },
  klondike: {
    game: "Jogo",
    deal: "Distribuir",
    undo: "Desfazer",
    draw1: "Virar uma",
    draw3: "Virar três",
    exit: "Sair",
    score: "Pontos",
    time: "Tempo",
    won: "Você venceu!",
    again: "Distribuir de novo",
    stock: "Monte",
    empty: "vazio",
    cards: "cartas",
    ranks: ["Ás", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Valete", "Dama", "Rei"],
    suits: ["espadas", "copas", "ouros", "paus"],
    of: "de",
  },
  msn: {
    title: "MSN Messenger",
    chat: "João Pedro - Conversa",
    me: "Visitante",
    contact: "João Pedro",
    online: "Online",
    offline: "Offline",
    status: "(Online)",
    personal: "Disponível para projetos",
    personalHint: "<Digite uma mensagem pessoal>",
    menu: ["Arquivo", "Contatos", "Ações", "Ferramentas", "Ajuda"],
    chatMenu: ["Arquivo", "Editar", "Ações", "Ferramentas", "Ajuda"],
    signedIn: "acabou de entrar.",
    says: "diz:",
    typing: "João Pedro está digitando uma mensagem...",
    lastAt: (time: string) => `Última mensagem recebida às ${time}.`,
    to: "Para:",
    send: "Enviar",
    tools: { invite: "Convidar", files: "Enviar Arquivos", webcam: "Webcam", audio: "Áudio", games: "Jogos", email: "E-mail" },
    font: "Fonte",
    emoticons: "Emoticons",
    nudge: "Chamar a atenção",
    youNudged: "Você chamou a atenção.",
    nudged: "João Pedro chamou sua atenção!",
    tooSoon: "Você não pode chamar a atenção com tanta frequência.",
    input: "Mensagem",
    mailSubject: "Conversa no MSN do portfólio",
    hello: "oi! :D pode perguntar: projetos, stack, freela...",
    nudgeReply: "opa, tô aqui! :O",
    replies: [
      {
        keys: ["freela*", "orcamento*", "contrat*", "vaga*", "proposta*", "job", "trampo", "servico*", "projeto novo", "preciso de"],
        text: "bora! me conta o que você precisa e clica em E-mail ali em cima: a conversa chega inteira pra mim (y)",
      },
      {
        keys: ["projet*", "portfolio", "trabalhos", "fez", "feito"],
        text: "tá tudo em Meus Projetos. o HockPay é o meu xodó 8-)",
        link: { label: "Meus Projetos", app: "projects" },
      },
      {
        keys: ["stack", "tecnologia*", "linguage*", "react", "next", "node", "nest", "typescript", "postgres", "banco", "ia"],
        text: "TypeScript de ponta a ponta: React e Next na frente, Node e Nest atrás, Postgres embaixo. e IA quando resolve de verdade.",
      },
      {
        keys: ["experiencia*", "curriculo", "cv", "carreira", "trajetoria", "empresa*", "cargo", "senior", "pleno", "junior"],
        text: "fullstack pleno na CIPA desde 2025, júnior lá desde 2021. o resto tá aqui:",
        link: { label: "Trajetória", app: "journey" },
      },
      {
        keys: ["email", "e-mail", "contato", "telefone", "whats*", "zap", "falar com"],
        text: `${profile.email}, ou o botão E-mail aqui em cima, que já manda esta conversa :)`,
      },
      { keys: ["github", "codigo", "repo*"], text: "tá tudo aberto lá:", link: { label: "github.com/7Cass", href: profile.github } },
      { keys: ["linkedin"], text: "me adiciona lá ;)", link: { label: "LinkedIn", href: profile.linkedin } },
      { keys: ["quem e", "quem eh", "quem voce", "se apresenta", "sobre voce"], text: "João, dev fullstack em São Paulo. construo o software que a operação ainda faz na mão." },
      { keys: ["jog*", "pinball", "game*"], text: "clica em Jogos aqui em cima ;)", link: { label: "Pinball", app: "pinball" } },
      { keys: ["msn", "orkut", "nostalgia", "saudade*", "fotolog"], text: "saudade dessa época, né? :P" },
      { keys: ["valeu", "vlw", "obrigad*", "brigad*", "agradeco"], text: "imagina! :)" },
      { keys: ["tchau", "flw", "falou", "fui", "ate mais", "ate logo", "bye"], text: "falou! (y)" },
      { keys: ["kk*", "haha*", "hehe*", "rs", "rsrs*", "lol"], text: ":D" },
      { keys: ["oi", "ola", "oie", "eai", "e ai", "opa", "salve", "bom dia", "boa tarde", "boa noite", "hello", "hi", "hey"], text: "opa, tudo certo por aqui :)" },
    ] as MsnReply[],
    fallback: [
      "hmm, essa eu respondo melhor por e-mail: clica em E-mail ali em cima ;)",
      "anotado! :)",
      "boa. manda por e-mail que eu te respondo direitinho (y)",
    ],
  },
  tray: {
    language: "Idioma: português. Trocar para inglês",
    volume: "Volume",
    mute: "Mudo",
    soundOff: "Volume: mudo",
    clock: "Relógio",
  },
  balloon: {
    title: "Disponível para projetos",
    body: "Clique aqui para me escrever.",
    close: "Fechar",
  },
  window: { minimize: "Minimizar", maximize: "Maximizar", restore: "Restaurar", close: "Fechar", menu: "Menu da janela" },
  taskbar: {
    cascade: "Janelas em cascata",
    showDesktop: "Mostrar a área de trabalho",
    taskManager: "Gerenciador de Tarefas",
    properties: "Propriedades",
  },
  menu: ["Arquivo", "Editar", "Exibir", "Favoritos", "Ferramentas", "Ajuda"],
  apps: {
    about: "Sobre mim",
    projects: "Meus Projetos",
    journey: "Trajetória",
    contact: "Contato",
    cmd: "Prompt de comando",
    display: "Propriedades de Vídeo",
    recycle: "Lixeira",
    github: "GitHub",
    linkedin: "LinkedIn",
    pinball: "Pinball",
    spaceCadet: "3D Pinball for Windows - Space Cadet",
    deploy: "Deploy Pinball",
    run: "Executar",
    msn: "MSN Messenger",
    mines: "Campo Minado",
    solitaire: "Paciência",
    bughunt: "Caça-Bugs",
    klondike: "Klondike",
  },
  about: {
    tab: "Geral",
    system: "Sistema:",
    user: "Registrado para:",
    role: "Desenvolvedor fullstack",
    since: "Em uso desde",
    available: "Disponível para projetos",
    highlight: ["mão"],
    manifesto:
      "Construo o software que sua operação ainda faz na mão — e fico por perto depois que ele sobe.",
    skills: ["Produto sob medida", "Sistemas", "Integrações", "IA aplicada", "APIs", "Automação"],
    ok: "OK",
  },
  projects: {
    address: "Endereço",
    go: "Ir",
    back: "Voltar",
    tasks: "Tarefas do projeto",
    repo: "Ver o código",
    live: "Ver ao vivo",
    open: "Abrir",
    details: "Detalhes",
    places: "Outros locais",
    count: "objetos",
    stack: "Stack",
    hintSelect: "Selecione um projeto para ver os detalhes.",
  },
  journey: {
    title: "Gerenciador de Tarefas",
    tabs: ["Aplicativos", "Processos", "Desempenho"],
    task: "Tarefa",
    status: "Status",
    running: "Em execução",
    done: "Concluída",
    endTask: "Finalizar tarefa",
    newTask: "Nova tarefa...",
    denied: "Acesso negado: essa ainda está rodando.",
    processes: "Processos",
  },
  contact: {
    title: "Nova mensagem",
    to: "Para:",
    subject: "Assunto:",
    subjectDefault: "Oi, João!",
    placeholder: "Escreva aqui...",
    send: "Enviar",
    copy: "Copiar e-mail",
    copied: "Copiado!",
    reply: "Respondo em até 1 dia útil.",
  },
  cmd: {
    banner: "JP XP [versão 5.1.2026]",
    help: "Digite 'ajuda' para ver os comandos.",
    commands: {
      help: "ajuda",
      about: "sobre",
      projects: "projetos",
      contact: "contato",
      theme: "tema",
      clear: "cls",
      exit: "sair",
    },
    helpText: [
      "ajuda       mostra esta lista",
      "sobre       quem é o João",
      "projetos    lista os projetos",
      "contato     abre o e-mail",
      "tema <nome> azul, oliva, prata",
      "cls         limpa a tela",
      "sair        fecha esta janela",
    ],
    unknown: "não é reconhecido como um comando interno.",
    themeSet: "Tema aplicado.",
    themeUnknown: "Tema desconhecido. Tente: azul, oliva, prata.",
  },
  display: {
    tab: "Aparência",
    scheme: "Esquema de cores:",
    ok: "OK",
    cancel: "Cancelar",
    apply: "Aplicar",
  },
  themes: { blue: "Azul (padrão)", olive: "Verde-oliva", silver: "Prateado", classic: "Clássico" },
  recycle: {
    empty: "Esvaziar Lixeira",
    restore: "Restaurar este item",
    emptyDenied: "Não dá. Isso aí é história.",
    caption: "Versões antigas deste site.",
  },
  context: {
    arrange: "Organizar ícones por",
    byName: "Nome",
    byType: "Tipo",
    grid: "Alinhar à grade",
    refresh: "Atualizar",
    paste: "Colar",
    pasteShortcut: "Colar atalho",
    properties: "Propriedades",
    open: "Abrir",
    delete: "Excluir",
    deleteTitle: "Erro ao excluir",
    deleteBody: "Isso faz parte do portfólio. Fica.",
  },
  turnOff: {
    title: "Desligar o computador",
    standBy: "Em espera",
    turnOff: "Desligar",
    restart: "Reiniciar",
    cancel: "Cancelar",
  },
  off: { safe: "Agora é seguro desligar o computador.", powerOn: "Clique em qualquer lugar para ligar" },
  bsod: {
    lines: [
      "Um problema foi detectado e o JP XP foi desligado para evitar danos ao seu portfólio.",
      "FORMATACAO_NAO_AUTORIZADA",
      "Se esta é a primeira vez que você vê esta tela, reinicie. Se não for, pare de digitar 'format c:'.",
      "Pressione qualquer tecla para reiniciar.",
    ],
  },
  notFound: {
    title: "Erro",
    message: "O JP XP não pode encontrar este endereço. Verifique se o nome foi digitado corretamente e tente novamente.",
    ok: "OK",
  },
  eggs: {
    konami: "Esquema secreto destravado: Clássico",
    away: "Volta aqui!",
  },
}

export type Copy = typeof pt

const en: Copy = {
  meta: {
    title: "João Pedro Arruda — Fullstack Developer",
    description:
      "Fullstack developer in São Paulo. I build custom product — web, systems and applied AI — for operations still running on manual work.",
  },
  skip: "Skip to the desktop",
  os: { name: "JP XP", edition: "Fullstack Edition" },
  boot: { skip: "Skip", copyright: "© 2026 João Pedro Arruda" },
  welcome: {
    begin: "To begin, click your user name",
    guest: "Guest",
    owner: "João Pedro",
    ownerRole: "Fullstack developer",
    password: "Password",
    hint: "Password hint: send me an e-mail.",
    turnOff: "Turn off computer",
    loading: "Welcome",
  },
  start: {
    button: "Start",
    allPrograms: "All Programs",
    logOff: "Log Off",
    turnOff: "Turn Off Computer",
    language: "Ler em português",
    internet: "Internet",
    email: "E-mail",
    recent: "My Recent Documents",
    computer: "My Computer",
    control: "Control Panel",
    network: "My Network Places",
    run: "Run...",
    accessories: "Accessories",
    games: "Games",
    projects: "Projects",
  },
  run: {
    title: "Run",
    prompt: "Type the name of a program, folder, document, or Internet resource, and JP XP will open it for you.",
    open: "Open:",
    ok: "OK",
    cancel: "Cancel",
    notFound: (name: string) =>
      `JP XP cannot find '${name}'. Make sure you typed the name correctly, and then try again.`,
  },
  pinball: {
    start: "PRESS SPACE",
    ball: "BALL",
    over: "GAME OVER",
    best: "HIGH SCORE",
    paused: "PAUSED",
    drain: "BALL LOST",
    saved: "BALL SAVED",
    lanes: "SHIP IT",
    targets: "TARGETS",
    extra: "EXTRA BALL",
    keys: "Z  /  M  ·  SPACE",
    game: "Game",
    newGame: "New Game",
    exit: "Exit",
  },
  bughunt: {
    game: "Game",
    newGame: "New",
    easy: "Beginner",
    medium: "Intermediate",
    hard: "Expert",
    marks: "Marks (?)",
    exit: "Exit",
    left: "Bugs left",
    time: "Time",
    reset: "New game",
    best: "Best",
    board: "Buggy code. Click to open; right-click or long-press to mark.",
    cell: (row: number, col: number, state: string) => `Row ${row}, column ${col}: ${state}`,
    closed: "closed",
    marked: "breakpoint",
    question: "unsure",
    empty: "empty",
    bug: "bug",
  },
  klondike: {
    game: "Game",
    deal: "Deal",
    undo: "Undo",
    draw1: "Draw one",
    draw3: "Draw three",
    exit: "Exit",
    score: "Score",
    time: "Time",
    won: "You won!",
    again: "Deal again",
    stock: "Stock",
    empty: "empty",
    cards: "cards",
    ranks: ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"],
    suits: ["spades", "hearts", "diamonds", "clubs"],
    of: "of",
  },
  msn: {
    title: "MSN Messenger",
    chat: "João Pedro - Conversation",
    me: "Visitor",
    contact: "João Pedro",
    online: "Online",
    offline: "Not Online",
    status: "(Online)",
    personal: "Available for projects",
    personalHint: "<Type a personal message>",
    menu: ["File", "Contacts", "Actions", "Tools", "Help"],
    chatMenu: ["File", "Edit", "Actions", "Tools", "Help"],
    signedIn: "has just signed in.",
    says: "says:",
    typing: "João Pedro is typing a message...",
    lastAt: (time: string) => `Last message received at ${time}.`,
    to: "To:",
    send: "Send",
    tools: { invite: "Invite", files: "Send Files", webcam: "Webcam", audio: "Audio", games: "Games", email: "E-mail" },
    font: "Font",
    emoticons: "Emoticons",
    nudge: "Send a Nudge",
    youNudged: "You have just sent a nudge.",
    nudged: "João Pedro has just sent you a nudge!",
    tooSoon: "You cannot send nudges so often.",
    input: "Message",
    mailSubject: "Chat on the portfolio's MSN",
    hello: "hi! :D ask away: projects, stack, freelance...",
    nudgeReply: "hey, I'm here! :O",
    replies: [
      {
        keys: ["freelanc*", "quote", "budget", "hire", "hiring", "job*", "contract*", "proposal", "position", "role", "new project", "i need"],
        text: "let's do it! tell me what you need and click E-mail up there: the whole chat lands in my inbox (y)",
      },
      {
        keys: ["project*", "portfolio", "work", "built", "made"],
        text: "it's all in My Projects. HockPay is my favorite 8-)",
        link: { label: "My Projects", app: "projects" },
      },
      {
        keys: ["stack", "tech*", "language*", "react", "next", "node", "nest", "typescript", "postgres", "database", "ai"],
        text: "TypeScript end to end: React and Next up front, Node and Nest behind, Postgres underneath. and AI when it actually helps.",
      },
      {
        keys: ["experience", "resume", "cv", "career", "company", "senior", "junior", "years"],
        text: "mid-level fullstack at CIPA since 2025, junior there since 2021. the rest is here:",
        link: { label: "Experience", app: "journey" },
      },
      {
        keys: ["email", "e-mail", "contact", "phone", "whatsapp", "reach"],
        text: `${profile.email}, or the E-mail button up there, which sends this whole chat :)`,
      },
      { keys: ["github", "code", "repo*"], text: "it's all open over there:", link: { label: "github.com/7Cass", href: profile.github } },
      { keys: ["linkedin"], text: "add me there ;)", link: { label: "LinkedIn", href: profile.linkedin } },
      { keys: ["who are", "about you", "introduce"], text: "João, fullstack dev in São Paulo. I build the software your operation still does by hand." },
      { keys: ["game*", "play*", "pinball"], text: "click Games up there ;)", link: { label: "Pinball", app: "pinball" } },
      { keys: ["msn", "nostalgia", "nostalgic", "miss", "orkut"], text: "those were the days, huh? :P" },
      { keys: ["thanks", "thank", "thx", "ty", "cheers"], text: "anytime! :)" },
      { keys: ["bye", "cya", "later", "see you", "gotta go", "brb"], text: "see ya! (y)" },
      { keys: ["lol", "haha*", "hehe*", "lmao", "rofl"], text: ":D" },
      { keys: ["hi", "hello", "hey", "yo", "sup", "howdy", "good morning", "good evening", "oi", "ola"], text: "hey, all good here :)" },
    ] as MsnReply[],
    fallback: [
      "hmm, that one's better over e-mail: click E-mail up there ;)",
      "noted! :)",
      "good one. send it by e-mail and I'll give you a proper answer (y)",
    ],
  },
  tray: {
    language: "Language: English. Switch to Portuguese",
    volume: "Volume",
    mute: "Mute",
    soundOff: "Volume: muted",
    clock: "Clock",
  },
  balloon: {
    title: "Available for projects",
    body: "Click here to write to me.",
    close: "Close",
  },
  window: { minimize: "Minimize", maximize: "Maximize", restore: "Restore", close: "Close", menu: "Window menu" },
  taskbar: {
    cascade: "Cascade Windows",
    showDesktop: "Show the Desktop",
    taskManager: "Task Manager",
    properties: "Properties",
  },
  menu: ["File", "Edit", "View", "Favorites", "Tools", "Help"],
  apps: {
    about: "About me",
    projects: "My Projects",
    journey: "Experience",
    contact: "Contact",
    cmd: "Command Prompt",
    display: "Display Properties",
    recycle: "Recycle Bin",
    github: "GitHub",
    linkedin: "LinkedIn",
    pinball: "Pinball",
    spaceCadet: "3D Pinball for Windows - Space Cadet",
    deploy: "Deploy Pinball",
    run: "Run",
    msn: "MSN Messenger",
    mines: "Minesweeper",
    solitaire: "Solitaire",
    bughunt: "Bug Hunt",
    klondike: "Klondike",
  },
  about: {
    tab: "General",
    system: "System:",
    user: "Registered to:",
    role: "Fullstack developer",
    since: "In use since",
    available: "Available for projects",
    highlight: ["hand"],
    manifesto: "I build the software your operation still does by hand — and stick around after it ships.",
    skills: ["Custom product", "Systems", "Integrations", "Applied AI", "APIs", "Automation"],
    ok: "OK",
  },
  projects: {
    address: "Address",
    go: "Go",
    back: "Back",
    tasks: "Project Tasks",
    repo: "View the code",
    live: "View it live",
    open: "Open",
    details: "Details",
    places: "Other Places",
    count: "objects",
    stack: "Stack",
    hintSelect: "Select a project to see its details.",
  },
  journey: {
    title: "Task Manager",
    tabs: ["Applications", "Processes", "Performance"],
    task: "Task",
    status: "Status",
    running: "Running",
    done: "Finished",
    endTask: "End Task",
    newTask: "New Task...",
    denied: "Access denied: this one is still running.",
    processes: "Processes",
  },
  contact: {
    title: "New Message",
    to: "To:",
    subject: "Subject:",
    subjectDefault: "Hi, João!",
    placeholder: "Write here...",
    send: "Send",
    copy: "Copy e-mail",
    copied: "Copied!",
    reply: "I reply within 1 business day.",
  },
  cmd: {
    banner: "JP XP [Version 5.1.2026]",
    help: "Type 'help' to see the commands.",
    commands: {
      help: "help",
      about: "about",
      projects: "projects",
      contact: "contact",
      theme: "theme",
      clear: "cls",
      exit: "exit",
    },
    helpText: [
      "help         shows this list",
      "about        who João is",
      "projects     lists the projects",
      "contact      opens the e-mail",
      "theme <name> blue, olive, silver",
      "cls          clears the screen",
      "exit         closes this window",
    ],
    unknown: "is not recognized as an internal command.",
    themeSet: "Theme applied.",
    themeUnknown: "Unknown theme. Try: blue, olive, silver.",
  },
  display: {
    tab: "Appearance",
    scheme: "Color scheme:",
    ok: "OK",
    cancel: "Cancel",
    apply: "Apply",
  },
  themes: { blue: "Blue (default)", olive: "Olive Green", silver: "Silver", classic: "Classic" },
  recycle: {
    empty: "Empty the Recycle Bin",
    restore: "Restore this item",
    emptyDenied: "Can't do that. That's history.",
    caption: "Old versions of this site.",
  },
  context: {
    arrange: "Arrange Icons By",
    byName: "Name",
    byType: "Type",
    grid: "Align to Grid",
    refresh: "Refresh",
    paste: "Paste",
    pasteShortcut: "Paste Shortcut",
    properties: "Properties",
    open: "Open",
    delete: "Delete",
    deleteTitle: "Error Deleting File",
    deleteBody: "That's part of the portfolio. It stays.",
  },
  turnOff: {
    title: "Turn off computer",
    standBy: "Stand By",
    turnOff: "Turn Off",
    restart: "Restart",
    cancel: "Cancel",
  },
  off: { safe: "It's now safe to turn off your computer.", powerOn: "Click anywhere to power on" },
  bsod: {
    lines: [
      "A problem has been detected and JP XP has been shut down to prevent damage to your portfolio.",
      "UNAUTHORIZED_FORMAT_ATTEMPT",
      "If this is the first time you've seen this screen, restart. If it isn't, stop typing 'format c:'.",
      "Press any key to restart.",
    ],
  },
  notFound: {
    title: "Error",
    message: "JP XP cannot find this address. Make sure the name was typed correctly, and then try again.",
    ok: "OK",
  },
  eggs: {
    konami: "Secret color scheme unlocked: Classic",
    away: "Come back!",
  },
}

export const copy: Record<Locale, Copy> = { pt, en }
