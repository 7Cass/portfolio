export const site = {
  name: "João Pedro Arruda",
  email: "jaaopbr@gmail.com",
  github: "https://github.com/7Cass",
  linkedin: "https://www.linkedin.com/in/jparruda",
  available: true,
  /** Promessa de resposta usada no bloco de contato. */
  reply: "até 1 dia útil",
} as const

export interface Job {
  period: string
  title: string
  company: string
  mode: string
  body: string
  stack: string[]
}

/**
 * Duas entradas na mesma empresa de propósito: júnior e pleno separados
 * mostram a progressão, que é justamente o que uma linha só esconderia.
 * Sem cidade — o CV traz, o site não.
 */
export const journey: Job[] = [
  {
    period: "2025 — agora",
    title: "Desenvolvedor Fullstack Pleno",
    company: "CIPA Participações e Administração",
    mode: "Remoto",
    body: "Conduzo features críticas de ponta a ponta: levantamento de requisito, definição técnica, implementação, validação e acompanhamento depois que sobe. Sento com UX, usuário interno e área de negócio para virar necessidade de operação em decisão técnica.",
    stack: ["Angular", "RxJS", "NestJS", "PostgreSQL", "Redis", "BullMQ", "AWS S3"],
  },
  {
    period: "2021 — 2025",
    title: "Desenvolvedor Fullstack Júnior",
    company: "CIPA Participações e Administração",
    mode: "Remoto",
    body: "Três anos construindo e sustentando a mesma aplicação corporativa em produção. Migrei APIs de sistemas legados em Ruby e Java para Node.js, refatorei Angular antigo até virar código que dá para evoluir, e sincronizei dados entre bancos diferentes.",
    stack: ["Angular", "TypeScript", "NestJS", "Node.js", "PostgreSQL", "Firebase"],
  },
  {
    period: "2021",
    title: "Peer Coach",
    company: "Kenzie Academy",
    mode: "Remoto",
    body: "Mentoria de alunos na formação fullstack: revisão de código em JavaScript, React, Python e Flask, e o ano inteiro explicando o mesmo bug de dez formas diferentes até achar a que funcionava para cada pessoa.",
    stack: ["JavaScript", "React", "Python", "Flask", "PostgreSQL", "MongoDB"],
  },
]
