import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { createEvent } from "../function/create-event";
import {
  createEventSchema,
  eventResponse,
  errorResponse,
} from "../schemas/event-schemas";

export const createEventRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/events",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Cria um novo evento (movimentação)",
        tags: ["events"],
        security: [{ bearerAuth: [] }],
        body: createEventSchema,
        response: {
          201: eventResponse,
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const eventData = request.body;
        const { event } = await createEvent(eventData);

        return reply.status(201).send({
          event,
        });
      } catch (error) {
        console.error("Erro ao criar evento:", error);

        if (error instanceof Error) {
          return reply.status(400).send({
            error: error.message,
          });
        }

        return reply.status(500).send({
          error: "Erro interno do servidor.",
        });
      }
    }
  );
};
