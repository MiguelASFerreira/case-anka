import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { updateEvent } from "../function/update-event";
import {
  updateEventSchema,
  eventParamsSchema,
  eventResponse,
  errorResponse,
} from "../schemas/event-schemas";

export const updateEventRoute: FastifyPluginAsyncZod = async (app) => {
  app.put(
    "/events/:id",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Atualiza um evento existente",
        tags: ["events"],
        security: [{ bearerAuth: [] }],
        params: eventParamsSchema,
        body: updateEventSchema,
        response: {
          200: eventResponse,
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { id } = request.params;
        const eventData = request.body;

        const { event } = await updateEvent(id, eventData);

        return reply.status(200).send({
          event,
        });
      } catch (error) {
        console.error("Erro ao atualizar evento:", error);

        if (error instanceof Error) {
          if (error.message.includes("não encontrado")) {
            return reply.status(404).send({
              error: error.message,
            });
          }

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
