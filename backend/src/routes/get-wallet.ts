import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getClientWallet } from "../function/get-client-wallet";
import {
  walletResponse,
  errorResponse,
  clientGoalParamsSchema,
} from "../schemas/planning-schemas";

export const getWalletRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/clients/:clientId/wallet",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description: "Obtém a carteira atual e o percentual de alinhamento",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: clientGoalParamsSchema,
        response: {
          200: walletResponse,
          401: errorResponse,
          404: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { clientId } = request.params;
        const { wallet } = await getClientWallet(clientId);

        return reply.status(200).send({ wallet });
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
