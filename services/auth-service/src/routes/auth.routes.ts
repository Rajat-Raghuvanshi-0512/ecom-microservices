import { FastifyInstance } from 'fastify';
import { db } from '../lib/db.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  verifyAccessToken,
} from '../lib/jwt.js';
import { AppError } from '../lib/errors.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from '../types/index.js';

export async function authRoutes(fastify: FastifyInstance) {
  // Register
  fastify.post('/register', async (request, reply) => {
    const parseResult = registerSchema.safeParse(request.body);

    if (!parseResult.success) {
      throw parseResult.error;
    }

    const body = parseResult.data;

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      throw new AppError(
        409,
        'User with this email already exists',
        'USER_EXISTS'
      );
    }

    // Hash password
    const passwordHash = await hashPassword(body.password);

    // Create user
    const user = await db.user.create({
      data: {
        email: body.email,
        passwordHash,
        name: body.name,
      },
    });

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await signAccessToken(tokenPayload);
    const refreshToken = await signRefreshToken(tokenPayload);

    // Store refresh token
    await db.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return reply.status(201).send({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    });
  });

  // Login
  fastify.post('/login', async (request, reply) => {
    const parseResult = loginSchema.safeParse(request.body);

    if (!parseResult.success) {
      throw parseResult.error;
    }

    const body = parseResult.data;

    // Find user
    const user = await db.user.findUnique({
      where: { email: body.email },
    });

    if (!user) {
      throw new AppError(
        401,
        'Invalid email or password',
        'INVALID_CREDENTIALS'
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(
      user.passwordHash,
      body.password
    );

    if (!isValidPassword) {
      throw new AppError(
        401,
        'Invalid email or password',
        'INVALID_CREDENTIALS'
      );
    }

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await signAccessToken(tokenPayload);
    const refreshToken = await signRefreshToken(tokenPayload);

    // Store refresh token
    await db.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return reply.send({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    });
  });

  // Refresh token
  fastify.post('/refresh', async (request, reply) => {
    const parseResult = refreshTokenSchema.safeParse(request.body);

    if (!parseResult.success) {
      throw parseResult.error;
    }

    const body = parseResult.data;

    // Verify refresh token
    const payload = await verifyRefreshToken(body.refreshToken);

    if (!payload) {
      throw new AppError(401, 'Invalid refresh token', 'INVALID_TOKEN');
    }

    // Check if refresh token exists in database
    const refreshTokenRecord = await db.refreshToken.findUnique({
      where: { token: body.refreshToken },
      include: { user: true },
    });

    if (!refreshTokenRecord || refreshTokenRecord.expiresAt < new Date()) {
      throw new AppError(
        401,
        'Refresh token expired or invalid',
        'TOKEN_EXPIRED'
      );
    }

    // Generate new tokens
    const tokenPayload = {
      userId: refreshTokenRecord.user.id,
      email: refreshTokenRecord.user.email,
      role: refreshTokenRecord.user.role,
    };

    const accessToken = await signAccessToken(tokenPayload);
    const newRefreshToken = await signRefreshToken(tokenPayload);

    // Update refresh token in database
    await db.refreshToken.update({
      where: { id: refreshTokenRecord.id },
      data: {
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return reply.send({
      accessToken,
      refreshToken: newRefreshToken,
    });
  });

  // Logout
  fastify.post('/logout', async (request, reply) => {
    const parseResult = refreshTokenSchema.safeParse(request.body);

    if (!parseResult.success) {
      throw parseResult.error;
    }

    const body = parseResult.data;

    // Delete refresh token
    await db.refreshToken.deleteMany({
      where: { token: body.refreshToken },
    });

    return reply.send({ message: 'Logged out successfully' });
  });

  // Verify token (for other services to validate tokens)
  fastify.post('/verify', async (request, reply) => {
    const { token } = request.body as { token: string };

    if (!token) {
      throw new AppError(400, 'Token is required', 'MISSING_TOKEN');
    }

    const payload = await verifyAccessToken(token);

    if (!payload) {
      throw new AppError(401, 'Invalid token', 'INVALID_TOKEN');
    }

    return reply.send({
      valid: true,
      payload,
    });
  });
}
