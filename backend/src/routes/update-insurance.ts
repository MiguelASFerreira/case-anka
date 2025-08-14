import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { updateInsurance } from "../function/update-insurance";
import {
  updateInsuranceSchema,
  insuranceResponseSchema,
  errorResponse,
  insuranceParamsSchema,
} from "../schemas/insurance-schemas";

export const updateInsuranceRoute: FastifyPluginAsyncZod = async (app) => {
  app.put(
    "/insurances/:id",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Atualiza um seguro",
        tags: ["insurances"],
        security: [{ bearerAuth: [] }],
        params: insuranceParamsSchema,
        body: updateInsuranceSchema,
        response: {
          200: insuranceResponseSchema,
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
        const { id } = request.params;
        const updateData = request.body;

        const { insurance } = await updateInsurance({
          id,
          ...updateData,
        });

        return reply.status(200).send({ insurance });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === "Seguro não encontrado."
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
