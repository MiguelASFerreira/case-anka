import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { deleteInsurance } from "../function/delete-insurance";
import {
  errorResponse,
  insuranceParamsSchema,
} from "../schemas/insurance-schemas";
import z from "zod";

const deleteSuccessResponse = z.object({
  message: z.string(),
});

export const deleteInsuranceRoute: FastifyPluginAsyncZod = async (app) => {
  app.delete(
    "/insurances/:id",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Deleta um seguro",
        tags: ["insurances"],
        security: [{ bearerAuth: [] }],
        params: insuranceParamsSchema,
        response: {
          200: deleteSuccessResponse,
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

        await deleteInsurance({ id });

        return reply.status(200).send({
          message: "Seguro deletado com sucesso.",
        });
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
