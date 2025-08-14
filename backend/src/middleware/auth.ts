import type { FastifyRequest, FastifyReply } from "fastify";
import type { UserRole } from "@prisma/client";

declare module "fastify" {
  interface FastifyRequest {
    user: {
      id: string;
      email: string;
      role: UserRole;
    };
  }
}

export async function authenticateMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    await request.jwtVerify();
  } catch (error) {
    return reply.status(401).send({
      error: "Token inválido ou expirado.",
    });
  }
}

export function requireRole(requiredRole: UserRole) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.status(401).send({
        error: "Usuário não autenticado.",
      });
    }

    const userRole = request.user.role;

    if (requiredRole === "ADVISOR" && userRole !== "ADVISOR") {
      return reply.status(403).send({
        error: "Acesso negado. Papel ADVISOR requerido.",
      });
    }
  };
}
