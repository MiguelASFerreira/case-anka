import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { updateWallet } from "../function/update-wallet";
import {
  updateWalletSchema,
  walletResponse,
  errorResponse,
  clientGoalParamsSchema,
} from "../schemas/planning-schemas";

export const updateWalletRoute: FastifyPluginAsyncZod = async (app) => {
  app.put(
    "/clients/:clientId/wallet",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description:
          "Registra ou atualiza a carteira e o patrimônio total de um cliente",
        tags: ["planning"],
        security: [{ bearerAuth: [] }],
        params: clientGoalParamsSchema,
        body: updateWalletSchema,
        response: {
          200: walletResponse,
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
        const walletData = request.body;

        const { wallet } = await updateWallet({
          clientId,
          ...walletData,
        });

        const alignmentPercentage = Math.round(wallet.alignment * 100);
        let alignmentCategory:
          | "verde"
          | "amarelo-claro"
          | "amarelo-escuro"
          | "vermelho";

        if (alignmentPercentage > 90) {
          alignmentCategory = "verde";
        } else if (alignmentPercentage >= 70) {
          alignmentCategory = "amarelo-claro";
        } else if (alignmentPercentage >= 50) {
          alignmentCategory = "amarelo-escuro";
        } else {
          alignmentCategory = "vermelho";
        }

        return reply.status(200).send({
          wallet: {
            ...wallet,
            alignmentPercentage,
            alignmentCategory,
          },
        });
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
