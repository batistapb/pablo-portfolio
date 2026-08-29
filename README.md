# Pablo // Dev & Cyber Security — Portfólio

Projeto de **portfólio pessoal**. Uma landing page animada + um _toolkit_ com 6
ferramentas de cyber security **funcionais de verdade**, rodando client-side (no
navegador) ou em serverless functions (Next.js API routes).

A ideia é mostrar código na prática em vez de só listar tecnologias: cada
ferramenta abaixo executa de fato e demonstra o conceito por trás dela.

🔗 **Online:** https://pablo-portfolio-kappa-five.vercel.app/

> Projeto pessoal, para fins de portfólio e estudo. Não é um produto e não tem
> vínculo com nenhuma empresa.

## Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS v4**
- **Framer Motion** — transições e microinterações
- **Web Crypto API** — criptografia de arquivo e brute force de JWT, 100% no navegador
- **`otpauth` + `qrcode`** — simulador 2FA/TOTP
- APIs públicas: [OSV.dev](https://osv.dev) (vulnerabilidades de dependências) + DNS/WHOIS nativos do Node

## Ferramentas incluídas

| Ferramenta | Onde roda | O que faz |
|---|---|---|
| Port Scanner | API route (`/api/tools/port-scan`) | Varredura TCP real de portas comuns, com bloqueio de IPs privados/internos |
| JWT Security Analyzer | 100% client-side | Decodifica header/payload, avalia expiração/algoritmo, tenta quebrar segredos HS256 fracos com wordlist |
| OSINT Tool | API route (`/api/tools/osint`) | WHOIS + registros DNS (A/AAAA/MX/TXT/NS/CNAME) de um domínio |
| Dependency Vulnerability Scanner | API route (`/api/tools/dep-scan`) | Analisa um `package.json` contra a base pública OSV.dev |
| 2FA Simulator | 100% client-side | Gera segredo TOTP (RFC 6238) + QR code, mostra o código ao vivo e valida a verificação |
| File Encryptor | 100% client-side | AES-256-GCM + PBKDF2 via Web Crypto API — o arquivo nunca sai do navegador |

## Estrutura

```
src/
├── app/
│   ├── api/tools/          # serverless routes: port-scan, osint, dep-scan
│   ├── layout.tsx          # shell + metadata
│   ├── page.tsx
│   └── globals.css         # Tailwind v4 + animações
├── components/
│   ├── hero.tsx            # landing
│   ├── about.tsx           # seção "sobre mim"
│   ├── portfolio-app.tsx   # troca entre landing e toolkit
│   ├── backgrounds/        # grid isométrico animado
│   └── tools/              # UI de cada ferramenta + workspace
└── lib/
    ├── site-config.ts      # nome, bio, redes, stats  (edite aqui)
    ├── tools-data.ts       # metadados das ferramentas (nome, cor, ícone)
    ├── net-guard.ts        # guarda anti-SSRF (bloqueio de IP privado/reservado)
    ├── jwt.ts / crypto-file.ts
    └── utils.ts
```

## Editar o conteúdo do site

Todo o texto de identidade (nome, bio, história, links de redes, stats do hero e
foto da seção "sobre") está centralizado em **`src/lib/site-config.ts`** — edite
esse arquivo e pronto, nenhum outro componente precisa mudar. A foto fica em
`public/`.

Os metadados de cada ferramenta (nome, cor, ícone, descrição) estão em
`src/lib/tools-data.ts`.

## Rodando localmente

```bash
npm install
npm run dev
```

Acesse http://localhost:3000

## Build de produção

```bash
npm run build
npm start
```

## Deploy no Vercel

O projeto **não precisa de nenhuma variável de ambiente** — é zero-config no
Vercel.

```bash
npm install -g vercel
vercel login
vercel --prod
```

Ou importe o repositório em https://vercel.com/new.

## Notas de segurança

- O Port Scanner e o OSINT Tool bloqueiam IPs privados/reservados
  (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, loopback, link-local etc.)
  para evitar abuso (SSRF) contra infraestrutura interna.
- Todas as ferramentas são para **fins educacionais** — use apenas em alvos que
  você possui ou tem autorização explícita para testar.
- O File Encryptor e o JWT Analyzer processam tudo no navegador; nada é enviado
  a um servidor.

## Autor

**Pablo Batista Danski** — Florianópolis, Brasil

- GitHub: [@batistapb](https://github.com/batistapb)
- LinkedIn: [pablopbpb](https://linkedin.com/in/pablopbpb)
