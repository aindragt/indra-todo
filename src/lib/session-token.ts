import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE_NAME = "indra_todo_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 hari

export interface SessionPayload {
  sub: "owner";
  authenticated: true;
  iat?: number;
  exp?: number;
}

function getSecretKey(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
  const secretKey = getSecretKey();
  if (!secretKey) {
    throw new Error("AUTH_SECRET belum dikonfigurasi di environment variables.");
  }

  return new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("owner")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) {
    return null;
  }

  const secretKey = getSecretKey();
  if (!secretKey) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (payload.sub !== "owner" || payload.authenticated !== true) {
      return null;
    }

    return {
      sub: "owner",
      authenticated: true,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return new Uint8Array(digest);
}

export async function verifyAppPassword(inputPassword: string): Promise<boolean> {
  const configuredPassword = process.env.APP_PASSWORD;
  if (!configuredPassword || !inputPassword) {
    return false;
  }

  const [inputHash, configuredHash] = await Promise.all([
    sha256Bytes(inputPassword),
    sha256Bytes(configuredPassword),
  ]);

  let diff = 0;
  for (let i = 0; i < inputHash.length; i += 1) {
    diff |= inputHash[i] ^ configuredHash[i];
  }

  return diff === 0;
}

