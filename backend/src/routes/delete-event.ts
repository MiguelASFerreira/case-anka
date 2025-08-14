import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { deleteEvent } from "../function/delete-event";
import { eventParamsSchema, errorResponse } from "../schemas/event-schemas";
import z from "zod";

const deleteEventResponse = z.object({
  message: z.string(),
});

export const deleteEventRoute: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    "/events/:id",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Deleta um evento",
        tags: ["events"],
        security: [{ bearerAuth: [] }],
        params: eventParamsSchema,
        response: {
          200: deleteEventResponse,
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

        await deleteEvent(id);

        return reply.status(200).send({
          message: "Evento deletado com sucesso.",
        });
      } catch (error) {
        console.error("Erro ao deletar evento:", error);

        if (error instanceof Error) {
          if (error.message.includes("não encontrado")) {
            return reply.status(404).send({
              error: error.message,
            });
          }

          if (error.message.includes("sendo usado em simulações")) {
            return reply.status(400).send({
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
