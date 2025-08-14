import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getClientSuggestions } from "../function/get-client-suggestions";
import {
  suggestionsResponse,
  errorResponse,
  clientGoalParamsSchema,
} from "../schemas/planning-schemas";

export const getSuggestionsRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/suggestions/:clientId",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description:
          "Gera sugestões automáticas para um cliente com base na sua distância do plano",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: clientGoalParamsSchema,
        response: {
          200: suggestionsResponse,
          401: errorResponse,
          404: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { clientId } = request.params;
        const suggestions = await getClientSuggestions(clientId);

        return reply.status(200).send(suggestions);
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("não encontrado")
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
