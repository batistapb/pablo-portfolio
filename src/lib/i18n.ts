// Bilingual copy for the whole site (PT-BR / EN).
//
// `pt` is the source of truth for the shape; `en` must mirror it exactly
// (TypeScript enforces this via the `Dict` type below).
//
// Parametrized strings are plain functions so call sites stay type-safe.

export type Locale = "pt" | "en";

export const LOCALES: Locale[] = ["pt", "en"];
export const DEFAULT_LOCALE: Locale = "pt";
export const LOCALE_STORAGE_KEY = "pablo-portfolio:locale";

const pt = {
  switcher: {
    label: "Idioma",
    pt: "Português",
    en: "Inglês",
  },

  common: {
    useExample: "Usar exemplo",
    networkError: "Falha de rede ao contatar o servidor.",
    invalidJson: "JSON inválido.",
    aboutHeading: "# sobre",
  },

  hero: {
    statusSuffix: "ferramentas ativas",
    greeting: "Olá, eu sou",
    build: "Eu construo",
    rotatingWords: [
      "port scanning.",
      "análise de JWT.",
      "OSINT de domínios.",
      "scan de vulnerabilidades.",
      "simulação de 2FA.",
      "criptografia de arquivos.",
    ],
    bio: "Dev focado em C#/.NET, Java e Python, estudando cyber security, este site é meu portfólio que aproveitei para exibir basicamente meu laboratório de ferramentas que criei para estudo: cada ferramenta abaixo roda de verdade, direto no navegador ou em uma function serverless.",
    cta: "Acessar o Toolkit",
    scrollHint: "role para saber mais",
    scrollAria: "Rolar para a seção sobre mim",
    toolkitAria: "Abrir o toolkit",
    stats: [
      { value: "06", label: "Ferramentas ativas" },
      { value: "100% live", label: "Execução" },
      { value: ".NET · Java · Python · MySQL", label: "Stack" },
    ],
    safeNote: "as tools rodam com segurança em serverless functions isoladas",
  },

  about: {
    kicker: "sobre mim",
    role: "Desenvolvedor & Cyber Security",
    location: "Florianópolis - Brasil",
    photoAlt: "Foto de Pablo",
    paragraphs: [
      "Sou o Pablo, desenvolvedor brasileiro que gosta de desenvolver sistemas e entender a lógica por trás de seu funcionamento. Minha base é back-end com C#/.NET, Java e Python, mas o que me move mesmo é entender a lógica por trás das funções que existem nos códigos.",
      "Comecei programando por curiosidade quando mais novo, automatizando tarefas chatas e criando pequenos projetos e fui puxando cada fio até virar rotina: APIs, bancos de dados, integrações e a parte menos glamourosa de manter tudo isso de pé em produção.",
      "Há algum tempo me interessei pela área de cyber security: estudo redes, criptografia, análise de vulnerabilidades e OSINT, sempre praticando em ambientes controlados e no meu próprio código. Este portfólio nasceu daí em vez de listar buzzwords, cada ferramenta aqui roda de verdade e mostra o conceito por trás dela.",
      "Meu objetivo é atuar na área de desenvolvimento e segurança ofensiva/defensiva, escrevendo código que já nasce pensando em como ele poderia ser explorado e utilizando boas práticas.",
    ],
    stack: [".NET / C#", "Java", "Python", "MySQL", "Cyber Security", "OSINT"],
  },

  workspace: {
    home: "Início",
    toolsMenuAria: "Abrir menu de ferramentas",
    toolsMenu: "Ferramentas",
    viewRepo: "Visite o repositório",
    noticeHeading: "# aviso",
    notice:
      "Estas ferramentas são para fins educacionais. Use apenas em alvos que você possui ou tem autorização explícita para testar.",
  },

  tools: {
    "port-scanner": {
      name: "Port Scanner",
      shortName: "PortScan",
      tagline: "Varredura TCP em tempo real",
      description:
        "Varre as portas mais comuns de um host e reporta quais estão abertas, fechadas ou filtradas, com round-trip time por porta.",
    },
    "jwt-analyzer": {
      name: "JWT Security Analyzer",
      shortName: "JWTAnalyzer",
      tagline: "Decodificação e auditoria de tokens",
      description:
        "Decodifica header/payload, avalia expiração, algoritmo e tenta quebrar segredos HS256 fracos com um dicionário embutido — 100% no navegador.",
    },
    osint: {
      name: "OSINT Tool",
      shortName: "OSINT",
      tagline: "Reconhecimento de domínio",
      description:
        "Consulta WHOIS e registros DNS (A, AAAA, MX, TXT, NS, CNAME) de um domínio para reconhecimento passivo.",
    },
    "dep-scanner": {
      name: "Dependency Vulnerability Scanner",
      shortName: "DepScan",
      tagline: "CVEs em dependências npm",
      description:
        "Analisa um package.json contra a base pública OSV.dev e lista vulnerabilidades conhecidas por pacote e versão.",
    },
    "totp-simulator": {
      name: "2FA Simulator",
      shortName: "2FA Sim",
      tagline: "TOTP na prática",
      description:
        "Gera um segredo TOTP (RFC 6238) com QR code, mostra o código atual em tempo real e valida a verificação — tudo client-side.",
    },
    "file-encryptor": {
      name: "File Encryptor",
      shortName: "CryptFile",
      tagline: "AES-256-GCM no navegador",
      description:
        "Criptografa e descriptografa arquivos localmente com AES-GCM e derivação de chave PBKDF2 — o arquivo nunca sai do seu dispositivo.",
    },
  },

  portScanner: {
    hostLabel: "Host ou IP público",
    startScan: "Iniciar scan",
    emptyHost: "Informe um host ou IP.",
    genericError: "Erro ao escanear.",
    resultTitle: "Resultado",
    emptyResult: "Execute um scan para ver os resultados aqui.",
    openCount: (n: number) => `${n} abertas`,
    checkedCount: (n: number) => `${n} portas verificadas`,
    aboutLines: [
      "Varre 20 portas TCP comuns via conexão real, com timeout de 1.5s por porta.",
      "Hosts privados/internos são bloqueados por segurança (proteção contra SSRF).",
    ],
    aboutHighlight: "scanme.nmap.org é oficialmente mantido para testes de scanners.",
  },

  jwtAnalyzer: {
    tokenLabel: "Token JWT",
    analyze: "Analisar token",
    emptyToken: "Cole um JWT para analisar.",
    header: "Header",
    payload: "Payload",
    findingsTitle: "Achados de segurança",
    emptyFindings: "Analise um token para ver os achados aqui.",
    bruteForceTitle: (alg: string) => `Força bruta de segredo fraco (${alg})`,
    bruteForceHint: (n: number) =>
      `Testa ${n.toLocaleString("pt-BR")} segredos (fracos comuns de JWT + top rockyou) contra a assinatura HMAC — tudo no navegador, nada é enviado para nenhum servidor.`,
    bruteForceButton: "Tentar quebrar segredo",
    deepScanButton: "Scan profundo · rockyou 100k",
    deepScanHint: "Baixa ~800 KB e testa 100.000 senhas — pode levar de alguns segundos a um minuto.",
    loadingWordlist: "Baixando wordlist rockyou…",
    deepScanFailed: "Não foi possível baixar a wordlist rockyou.",
    bruteForceProgress: (tried: number, total: number) =>
      `Testando ${tried.toLocaleString("pt-BR")} / ${total.toLocaleString("pt-BR")}…`,
    bruteForceCancel: "Cancelar",
    bruteForceFound: (secret: string) =>
      `Segredo fraco encontrado: "${secret}" — este token pode ser forjado por qualquer pessoa.`,
    bruteForceNotFound: "Nenhum segredo da wordlist combinou — bom sinal.",
  },

  osint: {
    domainLabel: "Domínio",
    lookup: "Consultar",
    emptyDomain: "Informe um domínio.",
    genericError: "Erro na consulta.",
    emptyWhois: "Consulte um domínio para ver o WHOIS aqui.",
  },

  depScanner: {
    label: "package.json",
    scan: "Escanear vulnerabilidades",
    exampleWithCves: "Usar exemplo (com CVEs conhecidas)",
    emptyInput: "Cole o conteúdo de um package.json.",
    genericError: "Erro ao escanear dependências.",
    osvNotePrefix: "Consulta a base pública ",
    osvNoteSuffix: " — funciona melhor com versões fixas (sem ^/~).",
    reportTitle: "Relatório",
    emptyReport: "Escaneie um package.json para ver o relatório aqui.",
    analyzedCount: (n: number) => `${n} pacotes analisados`,
    vulnerableCount: (n: number) => `${n} com vulnerabilidades`,
    cveCount: (n: number) => `${n} CVE(s)`,
  },

  totp: {
    seedTitle: "Seed TOTP (RFC 6238)",
    newSecret: "Novo segredo",
    secretLabel: "Segredo (Base32)",
    qrAlt: "QR code TOTP",
    currentCode: "código atual",
    validateTitle: "Validar um código",
    validateHint:
      "Digite (ou escaneie o QR no seu app autenticador e digite) o código de 6 dígitos para simular a verificação do lado do servidor.",
    codeLabel: "Código de 6 dígitos",
    verify: "Verificar código",
    valid: "Código válido",
    invalid: "Código inválido ou expirado",
    howHeading: "# como funciona",
    howLines: (period: number) => [
      "1. Servidor e app compartilham um segredo secreto (via QR code).",
      "2. Ambos calculam HMAC-SHA1(segredo, floor(unixtime / 30)).",
      `3. Os 6 últimos dígitos truncados viram o código — válido por ${period}s.`,
    ],
  },

  fileEncryptor: {
    encrypt: "Criptografar",
    decrypt: "Descriptografar",
    dropzone: "Arraste um arquivo ou clique para selecionar",
    passwordLabel: "Senha",
    passwordPlaceholder: "Uma senha forte, só sua",
    encryptFile: "Criptografar arquivo",
    decryptFile: "Descriptografar arquivo",
    emptyInput: "Selecione um arquivo e informe uma senha.",
    unexpectedError: "Falha inesperada.",
    ready: (name: string) => `${name} pronto`,
    howTitle: "Como funciona",
    howSteps: [
      "A senha passa por PBKDF2 (250.000 iterações, SHA-256) com um salt aleatório de 16 bytes — isso dificulta ataques de força bruta.",
      "A chave derivada de 256 bits é usada em AES-GCM com um IV aleatório de 12 bytes, cifrando o arquivo e gerando uma tag de autenticação.",
      "Tudo acontece via Web Crypto API, nativa do navegador — o arquivo e a senha nunca são enviados para nenhum servidor.",
    ],
    warning:
      "Se você perder a senha, o arquivo criptografado não pode ser recuperado — não há backdoor.",
  },

  // Consumed by src/lib/jwt.ts
  jwt: {
    formatInvalid: "Formato inválido: um JWT precisa ter 2 ou 3 segmentos separados por ponto.",
    headerDecodeFail: "Não foi possível decodificar o header (base64url/JSON inválido).",
    payloadDecodeFail: "Não foi possível decodificar o payload (base64url/JSON inválido).",
    tokenInvalid: "Token inválido.",
    noAlgTitle: "Header sem campo 'alg'",
    noAlgDetail:
      "Tokens sem algoritmo declarado são não-conformes e frequentemente mal tratados por bibliotecas.",
    algNoneTitle: "Algoritmo 'none' — assinatura desabilitada",
    algNoneDetail:
      "Um atacante pode forjar qualquer payload sem precisar de chave alguma. Bibliotecas JWT vulneráveis a esse ataque aceitam o token como válido.",
    symmetricTitle: (alg: string) => `Assinatura simétrica (${alg})`,
    symmetricDetail:
      "Cuidado com o algoritmo de confusão RS/HS: se o backend aceitar HS256 usando a chave pública RSA como segredo, o token pode ser forjado.",
    asymmetricTitle: (alg: string) => `Assinatura assimétrica (${alg})`,
    asymmetricDetail:
      "Boa prática: a chave privada nunca precisa estar no cliente para validar este token.",
    noExpTitle: "Sem claim 'exp' (expiração)",
    noExpDetail: "Tokens sem expiração ficam válidos indefinidamente se vazados ou roubados.",
    expiredTitle: "Token expirado",
    validTitle: "Token dentro da validade",
    expiredDetail: (date: string) => `Expirou em ${date}.`,
    validDetail: (date: string, minutes: number) =>
      `Expira em ${date} (${minutes} min restantes).`,
    longLifetimeTitle: "Tempo de vida longo",
    longLifetimeDetail: (hours: number) =>
      `O token vive por ~${hours}h. Considere tokens de curta duração + refresh token.`,
    nbfFutureTitle: "Token ainda não é válido (nbf no futuro)",
    nbfFutureDetail: (date: string) => `'not before' em ${date}.`,
    sensitiveTitle: "Possíveis dados sensíveis no payload",
    sensitiveDetail: (claims: string) =>
      `Claims suspeitas encontradas: ${claims}. O payload de um JWT é apenas codificado (base64), não é criptografado.`,
  },

  // Consumed by src/lib/crypto-file.ts
  cryptoFile: {
    invalidFile: "Arquivo inválido ou corrompido.",
    notOurFormat: "Este arquivo não foi criptografado por esta ferramenta.",
    decryptFail: "Falha ao descriptografar — senha incorreta ou arquivo corrompido.",
  },

  // Consumed by the API routes
  api: {
    rateLimited: (seconds: number) =>
      `Muitas requisições. Tente novamente em ${seconds}s.`,
    portScan: {
      invalidHost: "Informe um host ou IP válido (ex: scanme.nmap.org).",
      resolveFail: (host: string) => `Não foi possível resolver "${host}".`,
      privateBlocked: "Hosts privados, locais ou reservados não são permitidos nesta demo pública.",
    },
    osint: {
      invalidDomain: "Informe um domínio válido (ex: example.com).",
      noWhois: "Nenhuma resposta WHOIS disponível para este domínio.",
      whoisFail: (msg: string) => `Falha na consulta WHOIS: ${msg}`,
    },
    depScan: {
      invalidJson: "JSON inválido.",
      invalidPackageJson: "Cole um package.json válido.",
      noPinnedDeps:
        "Nenhuma dependência com versão fixa encontrada em 'dependencies'/'devDependencies'.",
      osvFail: (msg: string) => `Falha ao consultar OSV.dev: ${msg}`,
      noSummary: "Sem resumo disponível.",
    },
  },
};

export type Dict = typeof pt;

const en: Dict = {
  switcher: {
    label: "Language",
    pt: "Portuguese",
    en: "English",
  },

  common: {
    useExample: "Use example",
    networkError: "Network error while reaching the server.",
    invalidJson: "Invalid JSON.",
    aboutHeading: "# about",
  },

  hero: {
    statusSuffix: "tools online",
    greeting: "Hi, I'm",
    build: "I build",
    rotatingWords: [
      "port scanning.",
      "JWT analysis.",
      "domain OSINT.",
      "vulnerability scanning.",
      "2FA simulation.",
      "file encryption.",
    ],
    bio: "Developer focused on C#/.NET, Java and Python, studying cyber security, this site is my portfolio that I took advantage of to basically display my lab of tools that I created for study: every tool below actually runs, right in the browser or in a serverless function.",
    cta: "Open the Toolkit",
    scrollHint: "scroll to learn more",
    scrollAria: "Scroll to the about me section",
    toolkitAria: "Open the toolkit",
    stats: [
      { value: "06", label: "Live tools" },
      { value: "100% live", label: "Execution" },
      { value: ".NET · Java · Python · MySQL", label: "Stack" },
    ],
    safeNote: "tools run safely inside isolated serverless functions",
  },

  about: {
    kicker: "about me",
    role: "Developer & Cyber Security",
    location: "Florianópolis - Brazil",
    photoAlt: "Photo of Pablo",
    paragraphs: [
      "I'm Pablo, a Brazilian developer who likes to develop systems and understand the logic behind how they work. My foundation is back-end work with C#/.NET, Java and Python, but what really drives me is understanding the logic behind the functions that live in the code.",
      "I started programming out of curiosity when I was younger, automating boring tasks and building small projects, and kept pulling every thread until it became routine: APIs, databases, integrations and the less glamorous part of keeping all of it running in production.",
      "A while ago I got into cyber security: I study networking, cryptography, vulnerability analysis and OSINT, always practicing in controlled environments and on my own code. This portfolio grew out of that — instead of listing buzzwords, every tool here actually runs and shows the concept behind it.",
      "My goal is to work in development and offensive/defensive security, writing code that is built from the start with how it could be exploited in mind and following good practices.",
    ],
    stack: [".NET / C#", "Java", "Python", "MySQL", "Cyber Security", "OSINT"],
  },

  workspace: {
    home: "Home",
    toolsMenuAria: "Open tools menu",
    toolsMenu: "Tools",
    viewRepo: "Visit the repository",
    noticeHeading: "# notice",
    notice:
      "These tools are for educational purposes. Use them only against targets you own or have explicit authorization to test.",
  },

  tools: {
    "port-scanner": {
      name: "Port Scanner",
      shortName: "PortScan",
      tagline: "Real-time TCP sweep",
      description:
        "Sweeps a host's most common ports and reports which are open, closed or filtered, with per-port round-trip time.",
    },
    "jwt-analyzer": {
      name: "JWT Security Analyzer",
      shortName: "JWTAnalyzer",
      tagline: "Token decoding and auditing",
      description:
        "Decodes header/payload, evaluates expiration and algorithm, and tries to crack weak HS256 secrets with a built-in wordlist — 100% in the browser.",
    },
    osint: {
      name: "OSINT Tool",
      shortName: "OSINT",
      tagline: "Domain reconnaissance",
      description:
        "Queries WHOIS and DNS records (A, AAAA, MX, TXT, NS, CNAME) of a domain for passive reconnaissance.",
    },
    "dep-scanner": {
      name: "Dependency Vulnerability Scanner",
      shortName: "DepScan",
      tagline: "CVEs in npm dependencies",
      description:
        "Checks a package.json against the public OSV.dev database and lists known vulnerabilities per package and version.",
    },
    "totp-simulator": {
      name: "2FA Simulator",
      shortName: "2FA Sim",
      tagline: "TOTP in practice",
      description:
        "Generates a TOTP secret (RFC 6238) with a QR code, shows the current code in real time and validates verification — all client-side.",
    },
    "file-encryptor": {
      name: "File Encryptor",
      shortName: "CryptFile",
      tagline: "AES-256-GCM in the browser",
      description:
        "Encrypts and decrypts files locally with AES-GCM and PBKDF2 key derivation — the file never leaves your device.",
    },
  },

  portScanner: {
    hostLabel: "Public host or IP",
    startScan: "Start scan",
    emptyHost: "Enter a host or IP.",
    genericError: "Scan failed.",
    resultTitle: "Result",
    emptyResult: "Run a scan to see the results here.",
    openCount: (n: number) => `${n} open`,
    checkedCount: (n: number) => `${n} ports checked`,
    aboutLines: [
      "Sweeps 20 common TCP ports over a real connection, with a 1.5s timeout per port.",
      "Private/internal hosts are blocked for safety (SSRF protection).",
    ],
    aboutHighlight: "scanme.nmap.org is officially maintained for testing scanners.",
  },

  jwtAnalyzer: {
    tokenLabel: "JWT token",
    analyze: "Analyze token",
    emptyToken: "Paste a JWT to analyze.",
    header: "Header",
    payload: "Payload",
    findingsTitle: "Security findings",
    emptyFindings: "Analyze a token to see the findings here.",
    bruteForceTitle: (alg: string) => `Weak-secret brute force (${alg})`,
    bruteForceHint: (n: number) =>
      `Tests ${n.toLocaleString("en-US")} secrets (common weak JWT secrets + top rockyou) against the HMAC signature — all in the browser, nothing is sent to any server.`,
    bruteForceButton: "Try to crack the secret",
    deepScanButton: "Deep scan · rockyou 100k",
    deepScanHint: "Downloads ~800 KB and tests 100,000 passwords — can take from a few seconds to a minute.",
    loadingWordlist: "Downloading rockyou wordlist…",
    deepScanFailed: "Could not download the rockyou wordlist.",
    bruteForceProgress: (tried: number, total: number) =>
      `Testing ${tried.toLocaleString("en-US")} / ${total.toLocaleString("en-US")}…`,
    bruteForceCancel: "Cancel",
    bruteForceFound: (secret: string) =>
      `Weak secret found: "${secret}" — this token can be forged by anyone.`,
    bruteForceNotFound: "No secret from the wordlist matched — good sign.",
  },

  osint: {
    domainLabel: "Domain",
    lookup: "Look up",
    emptyDomain: "Enter a domain.",
    genericError: "Lookup failed.",
    emptyWhois: "Look up a domain to see the WHOIS here.",
  },

  depScanner: {
    label: "package.json",
    scan: "Scan vulnerabilities",
    exampleWithCves: "Use example (with known CVEs)",
    emptyInput: "Paste the contents of a package.json.",
    genericError: "Dependency scan failed.",
    osvNotePrefix: "Queries the public ",
    osvNoteSuffix: " database — works best with pinned versions (no ^/~).",
    reportTitle: "Report",
    emptyReport: "Scan a package.json to see the report here.",
    analyzedCount: (n: number) => `${n} packages analyzed`,
    vulnerableCount: (n: number) => `${n} with vulnerabilities`,
    cveCount: (n: number) => `${n} CVE(s)`,
  },

  totp: {
    seedTitle: "TOTP seed (RFC 6238)",
    newSecret: "New secret",
    secretLabel: "Secret (Base32)",
    qrAlt: "TOTP QR code",
    currentCode: "current code",
    validateTitle: "Validate a code",
    validateHint:
      "Type (or scan the QR in your authenticator app and type) the 6-digit code to simulate server-side verification.",
    codeLabel: "6-digit code",
    verify: "Verify code",
    valid: "Valid code",
    invalid: "Invalid or expired code",
    howHeading: "# how it works",
    howLines: (period: number) => [
      "1. Server and app share a secret (via the QR code).",
      "2. Both compute HMAC-SHA1(secret, floor(unixtime / 30)).",
      `3. The truncated last 6 digits become the code — valid for ${period}s.`,
    ],
  },

  fileEncryptor: {
    encrypt: "Encrypt",
    decrypt: "Decrypt",
    dropzone: "Drag a file or click to select",
    passwordLabel: "Password",
    passwordPlaceholder: "A strong password, only yours",
    encryptFile: "Encrypt file",
    decryptFile: "Decrypt file",
    emptyInput: "Select a file and enter a password.",
    unexpectedError: "Unexpected failure.",
    ready: (name: string) => `${name} ready`,
    howTitle: "How it works",
    howSteps: [
      "The password goes through PBKDF2 (250,000 iterations, SHA-256) with a random 16-byte salt — this slows down brute-force attacks.",
      "The derived 256-bit key is used with AES-GCM and a random 12-byte IV, encrypting the file and producing an authentication tag.",
      "Everything happens through the browser-native Web Crypto API — the file and password are never sent to any server.",
    ],
    warning:
      "If you lose the password, the encrypted file cannot be recovered — there is no backdoor.",
  },

  jwt: {
    formatInvalid: "Invalid format: a JWT must have 2 or 3 dot-separated segments.",
    headerDecodeFail: "Could not decode the header (invalid base64url/JSON).",
    payloadDecodeFail: "Could not decode the payload (invalid base64url/JSON).",
    tokenInvalid: "Invalid token.",
    noAlgTitle: "Header without an 'alg' field",
    noAlgDetail:
      "Tokens without a declared algorithm are non-conformant and often mishandled by libraries.",
    algNoneTitle: "'none' algorithm — signature disabled",
    algNoneDetail:
      "An attacker can forge any payload without needing a key at all. JWT libraries vulnerable to this attack accept the token as valid.",
    symmetricTitle: (alg: string) => `Symmetric signature (${alg})`,
    symmetricDetail:
      "Watch out for the RS/HS confusion algorithm: if the backend accepts HS256 using the RSA public key as the secret, the token can be forged.",
    asymmetricTitle: (alg: string) => `Asymmetric signature (${alg})`,
    asymmetricDetail:
      "Good practice: the private key never needs to be on the client to validate this token.",
    noExpTitle: "No 'exp' claim (expiration)",
    noExpDetail: "Tokens without expiration stay valid indefinitely if leaked or stolen.",
    expiredTitle: "Expired token",
    validTitle: "Token within validity",
    expiredDetail: (date: string) => `Expired on ${date}.`,
    validDetail: (date: string, minutes: number) => `Expires on ${date} (${minutes} min left).`,
    longLifetimeTitle: "Long lifetime",
    longLifetimeDetail: (hours: number) =>
      `The token lives for ~${hours}h. Consider short-lived tokens + a refresh token.`,
    nbfFutureTitle: "Token not valid yet (nbf in the future)",
    nbfFutureDetail: (date: string) => `'not before' on ${date}.`,
    sensitiveTitle: "Possible sensitive data in the payload",
    sensitiveDetail: (claims: string) =>
      `Suspicious claims found: ${claims}. A JWT payload is only encoded (base64), not encrypted.`,
  },

  cryptoFile: {
    invalidFile: "Invalid or corrupted file.",
    notOurFormat: "This file was not encrypted by this tool.",
    decryptFail: "Decryption failed — wrong password or corrupted file.",
  },

  api: {
    rateLimited: (seconds: number) => `Too many requests. Try again in ${seconds}s.`,
    portScan: {
      invalidHost: "Enter a valid host or IP (e.g. scanme.nmap.org).",
      resolveFail: (host: string) => `Could not resolve "${host}".`,
      privateBlocked: "Private, local or reserved hosts are not allowed in this public demo.",
    },
    osint: {
      invalidDomain: "Enter a valid domain (e.g. example.com).",
      noWhois: "No WHOIS response available for this domain.",
      whoisFail: (msg: string) => `WHOIS lookup failed: ${msg}`,
    },
    depScan: {
      invalidJson: "Invalid JSON.",
      invalidPackageJson: "Paste a valid package.json.",
      noPinnedDeps:
        "No pinned-version dependency found in 'dependencies'/'devDependencies'.",
      osvFail: (msg: string) => `Failed to query OSV.dev: ${msg}`,
      noSummary: "No summary available.",
    },
  },
};

export const messages: Record<Locale, Dict> = { pt, en };

export function getMessages(locale: string | undefined | null): Dict {
  return locale === "en" ? messages.en : messages.pt;
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return value === "en" ? "en" : "pt";
}
