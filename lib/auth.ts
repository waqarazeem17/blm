import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "blm_session";

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? 'blackline-matrix-local-development-session-key');

export type SessionPayload = {
  sub: string;
  role: "TRADER" | "MENTOR" | "ADMIN";
};

export function toSessionRole(role: string): SessionPayload['role'] {
  return role === 'ADMIN' || role === 'MENTOR' ? role : 'TRADER';
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
