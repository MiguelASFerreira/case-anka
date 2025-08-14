import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { createClient } from "../function/create-client";
import {
  createClientSchema,
  clientResponse,
  errorResponse,
} from "../schemas/client-schemas";

export const createClientRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/clients",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Cria um novo cliente",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        body: createClientSchema,
        response: {
          201: clientResponse,
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const clientData = request.body;
        const { client } = await createClient(clientData);

        return reply.status(201).send({
          client: {
            ...client,
            alignment: client.wallet?.alignment || 0,
            alignmentPercentage: Math.round(
              (client.wallet?.alignment || 0) * 100
            ),
          },
        });
      } catch (error) {
        if (error instanceof Error && error.message.includes("já existe")) {
          return reply.status(400).send({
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
