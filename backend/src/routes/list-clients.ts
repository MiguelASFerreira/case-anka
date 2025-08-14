import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getClients } from "../function/get-clients";
import {
  clientsQuerySchema,
  clientsResponse,
  errorResponse,
} from "../schemas/client-schemas";

export const listClientsRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/clients",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description: "Lista todos os clientes com paginação",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        querystring: clientsQuerySchema,
        response: {
          200: clientsResponse,
          401: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { page, limit, status } = request.query;
        const result = await getClients({ page, limit, status });

        return reply.status(200).send(result);
      } catch (error) {
        return reply.status(500).send({
          error:
            error instanceof Error ? error.message : "Erro interno do servidor",
        });
      }
    }
  );
};
