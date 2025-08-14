import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import {
  saveSimulationSchema,
  simulationResponseSchema,
  errorResponseSchema,
} from "../schemas/simulation-schemas";
import { saveSimulation } from "../function/save-simulation";

export const saveSimulationRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/simulations",
    {
      onRequest: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        tags: ["Simulações"],
        summary: "Salva uma nova simulação",
        description:
          "Salva uma nova versão de uma simulação (projeção) para um cliente",
        security: [{ bearerAuth: [] }],
        body: saveSimulationSchema,
        response: {
          201: simulationResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          403: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const { clientId, name, projectionData, assumedRate, events } =
          request.body;

        const result = await saveSimulation({
          clientId,
          name,
          projectionData,
          assumedRate,
          events,
        });

        return reply.code(201).send(result);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro interno do servidor";
        return reply.code(400).send({ error: message });
      }
    }
  );
};
