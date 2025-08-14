import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getClientById } from "../function/get-client-by-id";
import {
  clientParamsSchema,
  clientDetailResponse,
  errorResponse,
} from "../schemas/client-schemas";

export const getClientRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/clients/:id",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description: "Obtém os detalhes de um cliente específico",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        params: clientParamsSchema,
        response: {
          200: clientDetailResponse,
          401: errorResponse,
          404: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { id } = request.params;
        const result = await getClientById({ clientId: id });

        return reply.status(200).send(result);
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
