import { FastifyPluginAsync } from "fastify";
import rateLimit from "@fastify/rate-limit";

export const rateLimitPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(rateLimit, {
    max: 100, // Maximum number of requests
    timeWindow: "1 minute",
    errorResponseBuilder: (request, context) => {
      return {
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests, please try again later",
          retryAfter: context.ttl,
        },
      };
    },
  });
};

