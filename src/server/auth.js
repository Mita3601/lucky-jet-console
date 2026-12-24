import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const SESSION_COOKIE = "lucky_jet_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12;
const MAX_FAILED_ATTEMPTS = 5;
const FAILED_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

export function getAuthConfiguration() {
  const password = process.env.AUTH_PASSWORD;
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!password || Array.from(password).length < 12) {
    return { error: "AUTH_PASSWORD doit contenir au moins 12 caractères." };
  }

  if (!secret || Buffer.byteLength(secret) < 32) {
    return {
      error: "AUTH_SESSION_SECRET doit contenir au moins 32 octets aléatoires.",
    };
  }

  return { password, secret };
}

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function constantTimeStringMatch(left, right) {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

function sign(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function createSessionToken(secret) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const payload = `v1.${expiresAt}.${randomBytes(16).toString("base64url")}`;
  return `${payload}.${sign(payload, secret)}`;
}

function readSessionCookie(request) {
  const cookieHeader = request.headers.get("cookie") ?? "";

  for (const cookie of cookieHeader.split(";")) {
    const separator = cookie.indexOf("=");
    if (separator === -1 || cookie.slice(0, separator).trim() !== SESSION_COOKIE) {
      continue;
    }

    return cookie.slice(separator + 1).trim();
  }

  return null;
}

function hasValidSession(request, secret) {
  const token = readSessionCookie(request);
  if (!token) return false;

  const [version, expiresAtText, nonce, signature, ...extra] = token.split(".");
  if (
    version !== "v1" ||
    !/^\d+$/.test(expiresAtText ?? "") ||
    !/^[A-Za-z0-9_-]{22}$/.test(nonce ?? "") ||
    !signature ||
    extra.length > 0
  ) {
    return false;
  }

  const expiresAt = Number(expiresAtText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${version}.${expiresAtText}.${nonce}`;
  return constantTimeStringMatch(signature, sign(payload, secret));
}

function cookieOptions(request, maxAge) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

function clientAddress(request) {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function getAttemptBucket(address, now) {
  if (failedAttempts.size >= 1024) {
    for (const [key, value] of failedAttempts) {
      if (value.expiresAt <= now) failedAttempts.delete(key);
    }
  }

  let bucket = failedAttempts.get(address);
  if (!bucket || bucket.expiresAt <= now) {
    if (!bucket && failedAttempts.size >= 1024) {
      const oldestAddress = failedAttempts.keys().next().value;
      if (oldestAddress !== undefined) failedAttempts.delete(oldestAddress);
    }

    bucket = { count: 0, expiresAt: now + FAILED_ATTEMPT_WINDOW_MS };
    failedAttempts.set(address, bucket);
  }

  return bucket;
}

export function getAuthStatus(request) {
  const configuration = getAuthConfiguration();
  if (configuration.error) {
    return jsonResponse({ error: configuration.error }, 503);
  }

  return jsonResponse({
    authenticated: hasValidSession(request, configuration.secret),
  });
}

export async function logIn(request) {
  const configuration = getAuthConfiguration();
  if (configuration.error) {
    return jsonResponse({ error: configuration.error }, 503);
  }

  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Requête non autorisée." }, 403);
  }

  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return jsonResponse({ error: "Format de requête invalide." }, 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) {
    return jsonResponse({ error: "Requête trop volumineuse." }, 413);
  }

  let body;
  try {
    const rawBody = await request.text();
    if (rawBody.length > 4096) {
      return jsonResponse({ error: "Requête trop volumineuse." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Requête invalide." }, 400);
  }

  if (
    typeof body?.password !== "string" ||
    body.password.length === 0 ||
    body.password.length > 1024
  ) {
    return jsonResponse({ error: "Saisissez votre mot de passe." }, 400);
  }

  const now = Date.now();
  const address = clientAddress(request);
  const attempts = getAttemptBucket(address, now);
  if (attempts.count >= MAX_FAILED_ATTEMPTS) {
    return jsonResponse(
      { error: "Trop de tentatives. Réessayez dans quelques minutes." },
      429,
    );
  }

  if (!constantTimeStringMatch(body.password, configuration.password)) {
    attempts.count += 1;
    return jsonResponse({ error: "Mot de passe incorrect." }, 401);
  }

  failedAttempts.delete(address);
  return jsonResponse(
    { authenticated: true },
    200,
    {
      "Set-Cookie": `${SESSION_COOKIE}=${createSessionToken(configuration.secret)}; ${cookieOptions(request, SESSION_DURATION_SECONDS)}`,
    },
  );
}

export function logOut(request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Requête non autorisée." }, 403);
  }

  return jsonResponse(
    { authenticated: false },
    200,
    { "Set-Cookie": `${SESSION_COOKIE}=; ${cookieOptions(request, 0)}` },
  );
}
