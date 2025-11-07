import { FastifyInstance } from "fastify";
import { db } from "../lib/db.js";
import { verifyAccessToken } from "../lib/jwt.js";
import { AppError } from "../lib/errors.js";

export async function userRoutes(fastify: FastifyInstance) {
  // Get current user (protected route)
  fastify.get("/me", async (request, reply) => {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(401, "Authorization header missing", "UNAUTHORIZED");
    }

    const token = authHeader.substring(7);
    const payload = await verifyAccessToken(token);

    if (!payload) {
      throw new AppError(401, "Invalid token", "INVALID_TOKEN");
    }

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }

    return reply.send({ user });
  });
}

