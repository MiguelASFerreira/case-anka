import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { authenticateUser } from "../function/authenticate-user";

export const loginSchema = z.object({
  email: z.email("Formato de e-mail inválido."),
  password: z.string().min(1, "A senha é obrigatória."),
});

export const loginResponse = z.object({
  token: z.string(),
});

export const loginErrorResponse = z.object({
  error: z.string(),
});

export const loginRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/auth/login",
    {
      schema: {
        description: "Autentica um usuário e retorna um JWT",
        tags: ["auth"],
        body: loginSchema,
        response: {
          200: loginResponse,
          401: loginErrorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { email, password } = request.body;

        const { user } = await authenticateUser({ email, password });

        const token = await reply.jwtSign({
          id: user.id,
          email: user.email,
          role: user.role,
        });

        return reply.status(200).send({
          token,
        });
      } catch (error) {
        return reply.status(401).send({
          error:
            error instanceof Error ? error.message : "Erro interno do servidor",
        });
      }
    }
  );
};
