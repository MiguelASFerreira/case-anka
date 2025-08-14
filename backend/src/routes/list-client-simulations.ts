import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import {
  clientSimulationParamsSchema,
  simulationsResponseSchema,
  errorResponseSchema,
} from "../schemas/simulation-schemas";
import { getClientSimulations } from "../function/get-client-simulations";

export const listClientSimulationsRoute: FastifyPluginAsyncZod = async (
  app
) => {
  app.get(
    "/clients/:clientId/simulations",
    {
      onRequest: [authenticateMiddleware, requireRole("VIEWER")],
      schema: {
        tags: ["Simulações"],
        summary: "Lista simulações de um cliente",
        description: "Lista todas as simulações salvas de um cliente",
        security: [{ bearerAuth: [] }],
        params: clientSimulationParamsSchema,
        response: {
          200: simulationsResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const { clientId } = request.params;

        const result = await getClientSimulations(clientId);

        return reply.code(200).send(result);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro interno do servidor";
        const statusCode = message === "Cliente não encontrado." ? 404 : 400;
        return reply.code(statusCode).send({ error: message });
      }
    }
  );
};
