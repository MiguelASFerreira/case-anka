import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { updateClient } from "../function/update-client";
import {
  clientParamsSchema,
  updateClientSchema,
  clientResponse,
  errorResponse,
} from "../schemas/client-schemas";

export const updateClientRoute: FastifyPluginAsyncZod = async (app) => {
  app.put(
    "/clients/:id",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Atualiza os dados de um cliente",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        params: clientParamsSchema,
        body: updateClientSchema,
        response: {
          200: clientResponse,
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
        const updateData = request.body;

        const { client } = await updateClient({
          clientId: id,
          ...updateData,
        });

        return reply.status(200).send({
          client: {
            ...client,
            alignment: client.wallet?.alignment || 0,
            alignmentPercentage: Math.round(
              (client.wallet?.alignment || 0) * 100
            ),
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

        if (error instanceof Error && error.message.includes("já existe")) {
          return reply.status(400).send({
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
