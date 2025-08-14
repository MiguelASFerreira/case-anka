import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { createUser } from "../function/create-user";

export const registerUserSchema = z.object({
  name: z.string().trim().min(1, "O nome deve ter no mínimo 1 caracteres."),
  email: z.email(),
  password: z.string(),
  role: z.enum(["ADVISOR", "VIEWER"]).default("ADVISOR"),
});

export const registerUserResponse = z.object({
  user: z.object({
    id: z.string(),
    email: z.email("Formato de e-mail inválido."),
    password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
    role: z.enum(["ADVISOR", "VIEWER"]),
    createdAt: z.date(),
    updatedAt: z.date(),
  }),
});

export const registerUserRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/users",
    {
      schema: {
        description: "Registra um novo usuário",
        tags: ["users"],
        body: registerUserSchema,
        response: {
          201: registerUserResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const { name, email, password, role } = request.body;

        const { user } = await createUser({ name, email, password, role });

        return reply.status(201).send({ user });
      } catch (error) {
        throw error;
      }
    }
  );
};
