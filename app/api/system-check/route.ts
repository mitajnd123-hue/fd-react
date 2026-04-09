import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import { readFileSync } from "fs";
import path from "path";

const execAsync = promisify(exec);

export interface SubCheck {
  label: string;
  detail: string;
  passed: boolean;
}

interface CheckResult {
  label: string;
  required: string;
  current: string | null;
  passed: boolean;
  error?: string;
  subChecks?: SubCheck[];
}

function compareVersions(current: string, required: string): boolean {
  const parseParts = (v: string) =>
    v
      .replace(/[^0-9.]/g, "")
      .split(".")
      .map(Number);

  const cur = parseParts(current);
  const req = parseParts(required);

  for (let i = 0; i < Math.max(cur.length, req.length); i++) {
    const c = cur[i] ?? 0;
    const r = req[i] ?? 0;
    if (c > r) return true;
    if (c < r) return false;
  }
  return true; // equal
}

async function checkNode(): Promise<CheckResult> {
  const required = "25.5.0";
  const current = process.version.replace(/^v/, "");
  return {
    label: "Node.js Version",
    required: `>= ${required}`,
    current,
    passed: compareVersions(current, required),
  };
}

async function checkNpm(): Promise<CheckResult> {
  const required = "11.8.0";
  try {
    const { stdout } = await execAsync("npm --version");
    const current = stdout.trim();
    return {
      label: "npm Version",
      required: `>= ${required}`,
      current,
      passed: compareVersions(current, required),
    };
  } catch (err) {
    return {
      label: "npm Version",
      required: `>= ${required}`,
      current: null,
      passed: false,
      error: (err as Error).message,
    };
  }
}

async function checkPhp(): Promise<CheckResult> {
  const required = "8.1.24";
  try {
    const { stdout, stderr } = await execAsync("php -v");
    const output = stdout || stderr;
    const match = output.match(/PHP (\d+\.\d+\.\d+)/);
    const current = match ? match[1] : null;
    return {
      label: "PHP Version",
      required: `>= ${required}`,
      current,
      passed: current ? compareVersions(current, required) : false,
    };
  } catch (err) {
    return {
      label: "PHP Version",
      required: `>= ${required}`,
      current: null,
      passed: false,
      error: (err as Error).message,
    };
  }
}

async function checkComposer(): Promise<CheckResult> {
  const required = "2.9.3";
  try {
    const { stdout } = await execAsync("composer --version");
    const match = stdout.match(/Composer version (\d+\.\d+\.\d+)/);
    const current = match ? match[1] : null;
    return {
      label: "Composer Version",
      required: `>= ${required}`,
      current,
      passed: current ? compareVersions(current, required) : false,
    };
  } catch (err) {
    return {
      label: "Composer Version",
      required: `>= ${required}`,
      current: null,
      passed: false,
      error: (err as Error).message,
    };
  }
}

/** Strip single-line comments and return uncommented text */
function stripComments(content: string): string {
  return content
    .split("\n")
    .filter((line) => !line.trim().startsWith("#"))
    .join("\n");
}

/** Extract the VirtualHost block that contains ServerName <serverName> */
function extractVhostBlock(content: string, serverName: string): string | null {
  const matches = content.match(/<VirtualHost[\s\S]*?<\/VirtualHost>/gi);
  if (!matches) return null;
  for (const block of matches) {
    if (new RegExp(`ServerName\\s+${serverName}`, "i").test(block)) {
      return block;
    }
  }
  return null;
}

/**
 * Derive the backend project folder name from the Next.js cwd.
 * e.g. "C:/wamp64/www/pms-nextjs" → base name "pms"
 * e.g. "C:/wamp64/www/myapp-nextjs" → base name "myapp"
 * Falls back to stripping "-nextjs" or using the folder as-is.
 */
function deriveBackendName(): string {
  const folderName = path.basename(process.cwd()); // e.g. "pms-nextjs"
  // Remove common Next.js suffixes: -nextjs, -next, _nextjs, _next
  return folderName.replace(/[-_]next(js)?$/i, "");
}

/**
 * Derive the ServerName from BACKEND_URL env var.
 * e.g. "http://pms.local.io" → "pms.local.io"
 * Falls back to searching the vhost file for a block containing the derived backend path.
 */
function deriveServerName(): string | null {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) return null;
  try {
    return new URL(backendUrl).hostname; // "pms.local.io"
  } catch {
    return null;
  }
}

async function checkVhost(): Promise<CheckResult> {
  const vhostPath =
    process.env.APACHE_VHOSTS_CONFIG ||
    "C:/wamp64/bin/apache/apache2.4.54.2/conf/extra/httpd-vhosts.conf";

  const subChecks: SubCheck[] = [];

  // Dynamically derived names — works for any developer's machine
  const backendName = deriveBackendName();            // e.g. "pms"
  const serverName  = deriveServerName();             // e.g. "pms.local.io"
  const wwwDir      = path.dirname(process.cwd());   // e.g. "C:/wamp64/www"
  const backendDir  = path.join(wwwDir, backendName) // e.g. "C:/wamp64/www/pms"
    .replace(/\\/g, "/");                            // normalise to forward slashes

  try {
    const raw = readFileSync(vhostPath, "utf-8");
    const content = stripComments(raw);

    // ── Locate the right VirtualHost block ──────────────────────────────
    // Strategy 1: match by ServerName from BACKEND_URL
    // Strategy 2: match by DocumentRoot containing the derived backend dir
    let block: string | null = null;
    if (serverName) {
      block = extractVhostBlock(content, serverName);
    }
    if (!block) {
      // Fallback: find any VirtualHost whose DocumentRoot contains backendDir
      const allBlocks = content.match(/<VirtualHost[\s\S]*?<\/VirtualHost>/gi) ?? [];
      block = allBlocks.find((b) =>
        new RegExp(backendDir.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(b)
      ) ?? null;
    }

    // ── Sub-check 1: VirtualHost block exists ────────────────────────────
    const domain = serverName ?? backendDir;
    subChecks.push({
      label: `VirtualHost: ${domain}`,
      detail: block
        ? `ServerName ${domain} is defined in Apache vhosts config`
        : `No <VirtualHost> block found for ${domain}`,
      passed: !!block,
    });

    if (block) {
      // ── Sub-check 2: Backend (Yii2 default/web) ──────────────────────
      const backendPattern = new RegExp(
        `DocumentRoot\\s+"([^"]*${escapeRegex(backendName)}[/\\\\]default[/\\\\]web[^"]*)"`,
        "i"
      );
      const backendMatch = block.match(backendPattern);
      subChecks.push({
        label: "Backend (Yii2 Default)",
        detail: backendMatch
          ? backendMatch[0].trim()
          : `DocumentRoot for ${backendName}/default/web not found`,
        passed: !!backendMatch,
      });

      // ── Sub-check 3: API (Yii2 api/web) ─────────────────────────────
      const apiPattern = new RegExp(
        `Alias\\s+"?\\/api"?\\s+"([^"]*${escapeRegex(backendName)}[/\\\\]api[/\\\\]web[^"]*)"`,
        "i"
      );
      const apiMatch = block.match(apiPattern);
      subChecks.push({
        label: "API (Yii2 API)",
        detail: apiMatch
          ? apiMatch[0].trim()
          : `Alias /api for ${backendName}/api/web not found`,
        passed: !!apiMatch,
      });

      // ── Sub-check 4: Frontend (Next.js proxy) ────────────────────────
      const frontendMatch = block.match(
        /ProxyPass\s+"?\/app"?\s+"http:\/\/[^"]*3000[^"]*\/app[^"]*"/i
      );
      subChecks.push({
        label: "Frontend (Next.js)",
        detail: frontendMatch
          ? frontendMatch[0].trim()
          : "ProxyPass /app → :3000/app not found",
        passed: !!frontendMatch,
      });
    }

    const allPassed = subChecks.every((c) => c.passed);
    const passedCount = subChecks.filter((c) => c.passed).length;

    return {
      label: "Virtual Host Configuration",
      required: "Backend + API + Frontend vhosts set up",
      current: `${passedCount}/${subChecks.length} configured`,
      passed: allPassed,
      subChecks,
    };
  } catch (err) {
    return {
      label: "Virtual Host Configuration",
      required: "Backend + API + Frontend vhosts set up",
      current: null,
      passed: false,
      error: `Cannot read vhosts config: ${(err as Error).message}`,
      subChecks,
    };
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET() {
  const [node, npm, php, composer, vhost] = await Promise.all([
    checkNode(),
    checkNpm(),
    checkPhp(),
    checkComposer(),
    checkVhost(),
  ]);

  const checks: CheckResult[] = [vhost, node, npm, php, composer];
  const allPassed = checks.every((c) => c.passed);

  return NextResponse.json({ allPassed, checks });
}
