import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { createInsuranceRoute } from "./create-insurance";
import { listClientInsurancesRoute } from "./list-client-insurances";
import { updateInsuranceRoute } from "./update-insurance";
import { deleteInsuranceRoute } from "./delete-insurance";

export const insurancesRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(createInsuranceRoute);
  await app.register(listClientInsurancesRoute);
  await app.register(updateInsuranceRoute);
  await app.register(deleteInsuranceRoute);
};
