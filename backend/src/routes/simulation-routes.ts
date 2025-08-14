import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { projectSimulationRoute } from "./project-simulation";
import { saveSimulationRoute } from "./save-simulation";
import { listClientSimulationsRoute } from "./list-client-simulations";
import { getSimulationRoute } from "./get-simulation";

export const simulationRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(projectSimulationRoute);
  await app.register(saveSimulationRoute);
  await app.register(listClientSimulationsRoute);
  await app.register(getSimulationRoute);
};
