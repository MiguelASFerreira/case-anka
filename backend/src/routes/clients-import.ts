import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { authenticateMiddleware, requireRole } from "../middleware/auth";
import { clientImportService } from "../function/import-clients";
import { randomUUID } from "crypto";

const importProgressResponse = z.object({
  importId: z.string(),
  progress: z.object({
    total: z.number(),
    processed: z.number(),
    successful: z.number(),
    failed: z.number(),
    errors: z.array(
      z.object({
        row: z.number(),
        error: z.string(),
        data: z.any().optional(),
      })
    ),
    status: z.enum(["processing", "completed", "failed"]),
  }),
});

const importStartResponse = z.object({
  importId: z.string(),
  message: z.string(),
});

const errorResponse = z.object({
  error: z.string(),
});

export const clientsImportRoute: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/clients/import",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Importa clientes via arquivo CSV",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        consumes: ["multipart/form-data"],
        response: {
          202: importStartResponse,
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          500: errorResponse,
        },
      },
    },
    async (request, reply) => {
      try {
        const data = await request.file();

        if (!data) {
          return reply.status(400).send({
            error: "Nenhum arquivo foi enviado.",
          });
        }

        if (data.mimetype !== "text/csv" && !data.filename?.endsWith(".csv")) {
          return reply.status(400).send({
            error: "Apenas arquivos CSV são aceitos.",
          });
        }

        const importId = randomUUID();

        clientImportService
          .importClientsFromCSV(data.file, importId, (progress) => {})
          .catch((error) => {
            app.log.error("Erro durante importação:", error);
          });

        return reply.status(202).send({
          importId,
          message:
            "Importação iniciada. Use o endpoint /clients/import/status para acompanhar o progresso.",
        });
      } catch (error) {
        return reply.status(500).send({
          error:
            error instanceof Error ? error.message : "Erro interno do servidor",
        });
      }
    }
  );

  app.get(
    "/clients/import/status",
    {
      preHandler: [authenticateMiddleware, requireRole("ADVISOR")],
      schema: {
        description: "Endpoint SSE para acompanhar o progresso da importação",
        tags: ["clients"],
        security: [{ bearerAuth: [] }],
        querystring: z.object({
          importId: z.string().uuid("ImportId deve ser um UUID válido"),
        }),
        response: {
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
        },
      },
    },
    async (request, reply) => {
      const { importId } = request.query;

      const progress = clientImportService.getProgress(importId);

      if (!progress) {
        return reply.status(404).send({
          error: "Importação não encontrada ou expirada.",
        });
      }

      reply.raw.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Cache-Control",
      });

      const sendEvent = (data: any) => {
        reply.raw.write(`data: ${JSON.stringify(data)}\n\n`);
      };

      sendEvent({
        importId,
        progress,
      });

      const checkProgress = () => {
        const currentProgress = clientImportService.getProgress(importId);

        if (!currentProgress) {
          reply.raw.end();
          return;
        }

        sendEvent({
          importId,
          progress: currentProgress,
        });

        if (
          currentProgress.status === "completed" ||
          currentProgress.status === "failed"
        ) {
          setTimeout(() => {
            reply.raw.end();
            clientImportService.clearProgress(importId);
          }, 1000);
        } else {
          setTimeout(checkProgress, 1000);
        }
      };

      setTimeout(checkProgress, 1000);

      request.raw.on("close", () => {
        reply.raw.end();
      });

      request.raw.on("error", () => {
        reply.raw.end();
      });
    }
  );
};
