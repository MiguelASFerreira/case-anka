import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getClientGoals } from "../function/get-client-goals";
import {
  goalsResponse,
  errorResponse,
  clientGoalParamsSchema,
} from "../schemas/planning-schemas";

export const getGoalsRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/clients/:clientId/goals",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description: "Lista as metas de um cliente",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: clientGoalParamsSchema,
        response: {
          200: goalsResponse,
          401: errorResponse,
          404: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { clientId } = request.params;
        const { goals } = await getClientGoals(clientId);

        return reply.status(200).send({ goals });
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
