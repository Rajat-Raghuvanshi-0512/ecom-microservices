import { FastifyPluginAsync } from "fastify";
import cors from "@fastify/cors";
import { env } from "../config/env.js";

export const corsPlugin: FastifyPluginAsync = async (fastify) => {
  const origins = env.CORS_ORIGIN.split(",").map((origin) => origin.trim());

  await fastify.register(cors, {
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      if (origins.includes(origin) || env.NODE_ENV === "development") {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"), false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  });
};

