import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { deleteGoal } from "../function/delete-goal";
import { errorResponse, goalParamsSchema } from "../schemas/planning-schemas";
import z from "zod";

const deleteResponse = z.object({
  message: z.string(),
});

export const deleteGoalRoute: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    "/goals/:goalId",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Remove uma meta",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: goalParamsSchema,
        response: {
          200: deleteResponse,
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
        await deleteGoal(goalId);

        return reply.status(200).send({
          message: "Meta removida com sucesso.",
        });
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
