import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { updateGoal } from "../function/update-goal";
import {
  updateGoalSchema,
  goalResponse,
  errorResponse,
  goalParamsSchema,
} from "../schemas/planning-schemas";

export const updateGoalRoute: FastifyPluginAsyncZod = async (app) => {
  app.put(
    "/goals/:goalId",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Atualiza uma meta específica",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: goalParamsSchema,
        body: updateGoalSchema,
        response: {
          200: goalResponse,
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
        const { goalId } = request.params;
        const goalData = request.body;

        const { goal } = await updateGoal({
          goalId,
          ...goalData,
        });

        return reply.status(200).send({ goal });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("não encontrada")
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
