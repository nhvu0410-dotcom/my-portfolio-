declare const process: {
  env: Record<string, string | undefined>;
};

const MAX_BODY_BYTES = 8_192;
const BURST_WINDOW_MS = 10 * 60 * 1000;
const BURST_MAX_PER_IP = 5;
const MAX_TRACKED_IPS = 1_000;
const SUPABASE_TIMEOUT_MS = 10_000;

const ALLOWED_LANGUAGES = new Set(["en", "vi", "zh"]);
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Per-instance sliding window burst limiter (best-effort; DB enforces persistent limits).
const ipHits = new Map<string, number[]>();

interface InquiryRequestBody {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  brief?: unknown;
  language?: unknown;
  website?: unknown;
}

interface SupabaseErrorBody {
  message?: string;
  code?: string;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function isBurstLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - BURST_WINDOW_MS;

  const existing = ipHits.get(ip);
  const recent = existing ? existing.filter((ts) => ts > cutoff) : [];

  if (recent.length >= BURST_MAX_PER_IP) {
    ipHits.set(ip, recent);
    return true;
  }

  recent.push(now);

  // Evict oldest tracked entry if map grows beyond cap.
  if (!ipHits.has(ip) && ipHits.size >= MAX_TRACKED_IPS) {
    const oldestKey = ipHits.keys().next().value;
    if (oldestKey !== undefined) {
      ipHits.delete(oldestKey);
    }
  }

  ipHits.set(ip, recent);
  return false;
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const requestHost = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (requestHost && originHost === requestHost) {
    return true;
  }

  const configured = process.env.ALLOWED_ORIGINS;
  if (!configured) return false;

  const allowedEntries = configured
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  for (const entry of allowedEntries) {
    if (entry === origin.toLowerCase() || entry === originHost) {
      return true;
    }
    try {
      if (new URL(entry).host.toLowerCase() === originHost) {
        return true;
      }
    } catch {
      // Entry is a bare host rather than a full URL; already compared above.
    }
  }

  return false;
}

async function hashIp(ip: string, salt: string): Promise<string | null> {
  if (!ip || ip === "unknown") return null;

  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

export async function POST(request: Request): Promise<Response> {
  if (!isAllowedOrigin(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json({ error: "unsupported_media_type" }, { status: 415 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return Response.json({ error: "invalid" }, { status: 413 });
  }

  let body: InquiryRequestBody;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }
    body = parsed as InquiryRequestBody;
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // Honeypot trap: silently accept bot submissions without hitting Supabase.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true }, { status: 200 });
  }

  const ip = getClientIp(request);
  if (isBurstLimited(ip)) {
    return Response.json(
      { error: "rate_limit" },
      {
        status: 429,
        headers: { "Retry-After": "600" },
      }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const companyRaw =
    typeof body.company === "string" ? body.company.trim() : "";
  const company = companyRaw === "" ? null : companyRaw;
  const brief = typeof body.brief === "string" ? body.brief.trim() : "";
  const languageRaw =
    typeof body.language === "string" ? body.language.trim() : "en";
  const language = ALLOWED_LANGUAGES.has(languageRaw) ? languageRaw : "en";

  if (
    name.length < 1 ||
    name.length > 120 ||
    email.length < 5 ||
    email.length > 254 ||
    !EMAIL_REGEX.test(email) ||
    (company !== null && company.length > 160) ||
    brief.length < 1 ||
    brief.length > 3000
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_API_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) {
    return Response.json({ error: "server_error" }, { status: 500 });
  }

  const ipHash = await hashIp(ip, supabaseKey);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: supabaseKey,
    Prefer: "return=minimal",
  };

  if (supabaseKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SUPABASE_TIMEOUT_MS);

  let upstream: Response;
  try {
    upstream = await fetch(
      `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/project_inquiries`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          name,
          email,
          company,
          brief,
          language,
          source: "portfolio",
          ip_hash: ipHash,
        }),
        signal: controller.signal,
      }
    );
  } catch {
    return Response.json({ error: "unknown" }, { status: 502 });
  } finally {
    clearTimeout(timeoutId);
  }

  if (upstream.ok) {
    return Response.json({ ok: true }, { status: 201 });
  }

  let errorBody: SupabaseErrorBody = {};
  try {
    errorBody = (await upstream.json()) as SupabaseErrorBody;
  } catch {
    // Non-JSON upstream error; fall back to status classification.
  }

  const msg = errorBody.message ?? "";
  const dbCode = errorBody.code ?? "";

  if (
    msg.includes("RATE_LIMIT_GLOBAL") ||
    msg.includes("RATE_LIMIT_EMAIL") ||
    msg.includes("RATE_LIMIT_IP") ||
    upstream.status === 429
  ) {
    return Response.json({ error: "rate_limit" }, { status: 429 });
  }

  if (msg.includes("DUPLICATE_INQUIRY")) {
    return Response.json({ error: "duplicate" }, { status: 409 });
  }

  if (dbCode === "23514" || dbCode === "22001" || upstream.status === 400) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  return Response.json({ error: "unknown" }, { status: 502 });
}
