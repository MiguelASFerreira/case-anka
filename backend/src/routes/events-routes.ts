import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { createEventRoute } from "./create-event";
import { listEventsRoute } from "./list-events";
import { updateEventRoute } from "./update-event";
import { deleteEventRoute } from "./delete-event";

export const eventsRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(createEventRoute);
  await app.register(listEventsRoute);
  await app.register(updateEventRoute);
  await app.register(deleteEventRoute);
};
