import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { createClientRoute } from "./create-client";
import { listClientsRoute } from "./list-clients";
import { getClientRoute } from "./get-client";
import { updateClientRoute } from "./update-client";
import { deleteClientRoute } from "./delete-client";

export const clientsRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(createClientRoute);
  await app.register(listClientsRoute);
  await app.register(getClientRoute);
  await app.register(updateClientRoute);
  await app.register(deleteClientRoute);
};
