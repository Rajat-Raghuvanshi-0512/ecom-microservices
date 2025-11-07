import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { env } from '../config/env.js';

const accessSecret = new TextEncoder().encode(env.JWT_SECRET);
const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export interface TokenPayload extends JWTPayload {
  userId: string;
  email: string;
  role: string;
}

function isTokenPayload(payload: unknown): payload is TokenPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'userId' in payload &&
    'email' in payload &&
    'role' in payload &&
    typeof (payload as TokenPayload).userId === 'string' &&
    typeof (payload as TokenPayload).email === 'string' &&
    typeof (payload as TokenPayload).role === 'string'
  );
}

export async function signAccessToken(payload: TokenPayload): Promise<string> {
  const jwt = new SignJWT(payload as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(env.JWT_ACCESS_EXPIRES_IN);

  return jwt.sign(accessSecret);
}

export async function signRefreshToken(payload: TokenPayload): Promise<string> {
  const jwt = new SignJWT(payload as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(env.JWT_REFRESH_EXPIRES_IN);

  return jwt.sign(refreshSecret);
}

export async function verifyAccessToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, accessSecret);
    if (isTokenPayload(payload)) {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, refreshSecret);
    if (isTokenPayload(payload)) {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}
