import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import {
  simulationParamsSchema,
  simulationResponseSchema,
  errorResponseSchema,
} from "../schemas/simulation-schemas";
import { getSimulationById } from "../function/get-simulation-by-id";

export const getSimulationRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/simulations/:id",
    {
      onRequest: [authenticateMiddleware, requireRole("VIEWER")],
      schema: {
        tags: ["Simulações"],
        summary: "Obtém uma simulação específica",
        description:
          "Obtém os dados de uma simulação específica para visualização",
        security: [{ bearerAuth: [] }],
        params: simulationParamsSchema,
        response: {
          200: simulationResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const { id } = request.params;

        const result = await getSimulationById(id);

        return reply.code(200).send(result);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro interno do servidor";
        const statusCode = message === "Simulação não encontrada." ? 404 : 400;
        return reply.code(statusCode).send({ error: message });
      }
    }
  );
};
