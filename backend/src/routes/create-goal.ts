import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { createGoal } from "../function/create-goal";
import {
  createGoalSchema,
  goalResponse,
  errorResponse,
  clientGoalParamsSchema,
} from "../schemas/planning-schemas";

export const createGoalRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/clients/:clientId/goals",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Registra uma nova meta para um cliente",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: clientGoalParamsSchema,
        body: createGoalSchema,
        response: {
          201: goalResponse,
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
        const { clientId } = request.params;
        const goalData = request.body;

        const { goal } = await createGoal({
          clientId,
          ...goalData,
        });

        return reply.status(201).send({ goal });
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
