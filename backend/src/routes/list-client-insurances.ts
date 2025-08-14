import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { getClientInsurances } from "../function/get-client-insurances";
import {
  clientInsurancesResponseSchema,
  errorResponse,
  clientParamsSchema,
} from "../schemas/insurance-schemas";

export const listClientInsurancesRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/clients/:clientId/insurances",
    {
      preHandler: [authenticateMiddleware, requireRole("VIEWER")],
      schema: {
        description: "Lista os seguros de um cliente e sua distribuição",
        tags: ["insurances"],
        security: [{ bearerAuth: [] }],
        params: clientParamsSchema,
        response: {
          200: clientInsurancesResponseSchema,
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

        const result = await getClientInsurances({ clientId });

        return reply.status(200).send(result);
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
