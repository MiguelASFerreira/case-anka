import Fastify from "fastify";
import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { registerUserRoute } from "./routes/register-user";
import { loginRoute } from "./routes/login";
import { profileRoute } from "./routes/profile";
import { clientsRoutes } from "./routes/clients-routes";
import { clientsImportRoute } from "./routes/clients-import";
import { planningRoutes } from "./routes/planning-routes";
import { eventsRoutes } from "./routes/events-routes";
import { simulationRoutes } from "./routes/simulation-routes";
import { insurancesRoutes } from "./routes/insurances-routes";
import { env } from "./env";

export const app = Fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(jwt, {
  secret: env.JWT_SECRET,
});

app.register(multipart);

app.register(swagger, {
  transform: jsonSchemaTransform,
  openapi: {
    info: {
      title: "Wealth Planner API",
      description:
        "API para a ferramenta de planejamento financeiro Multi-Family Office.",
      version: "1.0.0",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
});

app.register(swaggerUI, {
  routePrefix: "/docs",
});

app.register(registerUserRoute);
app.register(loginRoute);
app.register(profileRoute);
app.register(clientsRoutes);
app.register(clientsImportRoute);
app.register(planningRoutes);
app.register(eventsRoutes);
app.register(simulationRoutes);
app.register(insurancesRoutes);

app.get("/health", async (request, reply) => {
  return { status: "ok" };
});
