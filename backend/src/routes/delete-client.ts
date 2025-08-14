import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { deleteClient } from "../function/delete-client";
import { clientParamsSchema, errorResponse } from "../schemas/client-schemas";

const deleteClientResponse = z.object({
  message: z.string(),
  client: z.object({
    id: z.string(),
    status: z.enum(["ACTIVE", "INACTIVE"]),
  }),
});

export const deleteClientRoute: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    "/clients/:id",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Marca um cliente como inativo",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        params: clientParamsSchema,
        response: {
          200: deleteClientResponse,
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
        const { client } = await deleteClient({ clientId: id });

        return reply.status(200).send({
          message: "Cliente marcado como inativo com sucesso",
          client: {
            id: client.id,
            status: client.status,
          },
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === "Cliente não encontrado"
        ) {
          return reply.status(404).send({
            error: error.message,
          });
        }

        return reply.status(500).send({
          error:
            error instanceof Error ? error.message : "Erro interno do servidor",
        });
      }
    }
  );
};
