import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getEvents } from "../function/get-events";
import { eventsListResponse, errorResponse } from "../schemas/event-schemas";

export const listEventsRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/events",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description: "Lista todos os eventos disponíveis",
        tags: ["events"],
        security: [{ bearerAuth: [] }],
        response: {
          200: eventsListResponse,
          401: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { events, total } = await getEvents();

        return reply.status(200).send({
          events,
          total,
        });
      } catch (error) {
        console.error("Erro ao listar eventos:", error);

        return reply.status(500).send({
          error: "Erro interno do servidor.",
        });
      }
    }
  );
};
