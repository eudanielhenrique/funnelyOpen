// Verificação automática de higiene para o repositório público.
// Impede que prints/docs internos, domínios de produção/clientes ou e-mails
// hardcoded entrem acidentalmente em commits ou Pull Requests.
//
// Uso: npm run check:hygiene
// Opcional: BLOCKED_TERMS="termo1,termo2" npm run check:hygiene
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { extname } from "node:path";

/** Arquivos públicos intencionais permitidos em public/ e docs/. */
const ALLOWED_PUBLIC_FILES = new Set(["public/favicon.svg"]);
const ALLOWED_DOCS_FILES = new Set(["docs/screenshot.png"]);

/** Domínios .br explicitamente permitidos no repositório público. */
const ALLOWED_BR_DOMAINS = new Set(["boraautomatizar.com.br"]);

/** Domínios de e-mail genéricos permitidos em exemplos/testes. */
const ALLOWED_EMAIL_DOMAINS = new Set(["example.com", "exemplo.com"]);

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".ico",
  ".icns",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".pdf",
  ".zip",
  ".avif",
  ".bmp",
  ".mp4",
  ".webm",
]);

const SKIP_CONTENT_FILES = new Set(["package-lock.json", "LICENSE"]);
const SKIP_EMAIL_FILES = new Set(["package-lock.json", "package.json", "LICENSE"]);

const BR_DOMAIN_RE = /\b([a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|app|org|net|dev)\.br)\b/gi;
const EMAIL_RE = /\b[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
const IMAGE_SUFFIX_RE = /\.(?:png|jpe?g|webp|gif|svg|ico|avif)$/i;

function listRepoFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" });
  return out
    .split("\0")
    .filter(Boolean)
    .filter((file) => existsSync(file));
}

function parseBlockedTerms(raw) {
  if (!raw) return [];
  return raw
    .split(/[\r\n,]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && !item.startsWith("#"))
    .map((item) => item.toLowerCase());
}

function isAllowedBrDomain(domain) {
  const lower = domain.toLowerCase();
  for (const allowed of ALLOWED_BR_DOMAINS) {
    if (lower === allowed || lower.endsWith(`.${allowed}`)) return true;
  }
  return false;
}

const files = listRepoFiles();
const blockedTerms = parseBlockedTerms(process.env.BLOCKED_TERMS ?? "");
const errors = [];

for (const file of files) {
  if (file.startsWith("public/") && !ALLOWED_PUBLIC_FILES.has(file)) {
    errors.push(
      `[arquivo bloqueado] ${file} — adicione em ALLOWED_PUBLIC_FILES (scripts/check-hygiene.mjs) se for asset público intencional.`,
    );
  }
  if (file.startsWith("docs/") && !ALLOWED_DOCS_FILES.has(file)) {
    errors.push(
      `[arquivo bloqueado] ${file} — adicione em ALLOWED_DOCS_FILES (scripts/check-hygiene.mjs) se for documentação pública intencional.`,
    );
  }

  if (blockedTerms.length > 0) {
    const lowerPath = file.toLowerCase();
    if (blockedTerms.some((term) => lowerPath.includes(term))) {
      errors.push(`[termo bloqueado] nome de arquivo não permitido: ${file}`);
    }
  }

  if (SKIP_CONTENT_FILES.has(file) || BINARY_EXTENSIONS.has(extname(file).toLowerCase())) {
    continue;
  }

  let content;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }

  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    for (const match of line.matchAll(BR_DOMAIN_RE)) {
      const domain = match[1];
      if (!isAllowedBrDomain(domain)) {
        errors.push(
          `[domínio não permitido] ${file}:${lineNo} contém "${domain}" (use placeholder como <seu-dominio> ou adicione à allowlist se for público).`,
        );
      }
    }

    if (!SKIP_EMAIL_FILES.has(file)) {
      for (const match of line.matchAll(EMAIL_RE)) {
        const full = match[0];
        const domain = match[1].toLowerCase();
        if (IMAGE_SUFFIX_RE.test(full)) continue;
        if (ALLOWED_EMAIL_DOMAINS.has(domain)) continue;
        errors.push(
          `[e-mail hardcoded] ${file}:${lineNo} contém "${full}" (remova e-mails pessoais/corporativos do código público).`,
        );
      }
    }

    if (blockedTerms.length > 0) {
      const lowerLine = line.toLowerCase();
      if (blockedTerms.some((term) => lowerLine.includes(term))) {
        errors.push(`[termo bloqueado] ocorrência detectada em ${file}:${lineNo}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("Falha na verificação de higiene do repositório:\n");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`Higiene OK (${files.length} arquivos verificados).`);
