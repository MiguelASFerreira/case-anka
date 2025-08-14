import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { authenticateMiddleware } from "../middleware/auth";
import { getUserProfile } from "../function/get-user-profile";

export const profileResponse = z.object({
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.email(),
    role: z.enum(["ADVISOR", "VIEWER"]),
    createdAt: z.date(),
    updatedAt: z.date(),
  }),
});

export const profileErrorResponse = z.object({
  error: z.string(),
});

export const profileRoute: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/profile",
    {
      preHandler: [authenticateMiddleware],
      schema: {
        description: "Retorna as informações do usuário autenticado",
        tags: ["users"],
        security: [{ bearerAuth: [] }],
        response: {
          200: profileResponse,
          401: profileErrorResponse,
          404: profileErrorResponse,
          500: profileErrorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { user: userFromToken } = request;

        const { user } = await getUserProfile({ userId: userFromToken.id });

        return reply.status(200).send({
          user,
        });
      } catch (error) {
        if (
          error instanceof Error &&
          error.message === "Usuário não encontrado"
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
