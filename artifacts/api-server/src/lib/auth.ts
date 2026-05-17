import { type Request, type Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthUser {
  id: string;
  username: string;
}

export const SESSION_COOKIE = "dhwani_session";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET must be set to a strong value (>=16 chars) for session signing.",
    );
  }
  return secret;
}

export function getStaticCredentials(): { username: string; password: string } {
  const username = process.env.AUTH_USERNAME;
  const password = process.env.AUTH_PASSWORD;
  if (!username || !password) {
    throw new Error(
      "AUTH_USERNAME and AUTH_PASSWORD must both be set in the environment.",
    );
  }
  return { username, password };
}

export function signSessionToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, username: user.username }, getJwtSecret(), {
    expiresIn: SESSION_TTL_SECONDS,
  });
}

export function verifySessionToken(token: string): AuthUser | null {
  try {
    const payload = jwt.verify(token, getJwtSecret()) as {
      sub: string;
      username: string;
    };
    if (!payload?.sub || !payload?.username) return null;
    return { id: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export function getSessionToken(req: Request): string | undefined {
  const authHeader = req.headers["authorization"];
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return req.cookies?.[SESSION_COOKIE];
}
