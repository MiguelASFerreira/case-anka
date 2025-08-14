import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { createInsurance } from "../function/create-insurance";
import {
  createInsuranceSchema,
  insuranceResponseSchema,
  errorResponse,
  clientParamsSchema,
} from "../schemas/insurance-schemas";

export const createInsuranceRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/clients/:clientId/insurances",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Registra um novo seguro para um cliente",
        tags: ["insurances"],
        security: [{ bearerAuth: [] }],
        params: clientParamsSchema,
        body: createInsuranceSchema,
        response: {
          201: insuranceResponseSchema,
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
        const insuranceData = request.body;

        const { insurance } = await createInsurance({
          clientId,
          ...insuranceData,
        });

        return reply.status(201).send({ insurance });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === "Cliente não encontrado."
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
