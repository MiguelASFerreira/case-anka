import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import {
  projectionRequestSchema,
  projectionResponseSchema,
  errorResponseSchema,
} from "../schemas/simulation-schemas";
import { simulateWealthCurve } from "../function/simulate-wealth-curve";

export const projectSimulationRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/simulations/project",
    {
      onRequest: [authenticateMiddleware, requireRole("VIEWER")],
      schema: {
        tags: ["Simulações"],
        summary: "Executa projeção patrimonial",
        description: "Executa a projeção patrimonial sem salvar os dados",
        security: [{ bearerAuth: [] }],
        body: projectionRequestSchema,
        response: {
          200: projectionResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const { initialState, events, rate } = request.body;

        const projection = simulateWealthCurve(initialState, events, rate);

        return reply.code(200).send({ projection });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro interno do servidor";
        return reply.code(400).send({ error: message });
      }
    }
  );
};
