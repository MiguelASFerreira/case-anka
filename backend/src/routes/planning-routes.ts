import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { createGoalRoute } from "./create-goal";
import { getGoalsRoute } from "./get-goals";
import { updateGoalRoute } from "./update-goal";
import { deleteGoalRoute } from "./delete-goal";
import { updateWalletRoute } from "./update-wallet";
import { getWalletRoute } from "./get-wallet";
import { getSuggestionsRoute } from "./get-suggestions";

export const planningRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(createGoalRoute);
  await app.register(getGoalsRoute);
  await app.register(updateGoalRoute);
  await app.register(deleteGoalRoute);
  await app.register(updateWalletRoute);
  await app.register(getWalletRoute);
  await app.register(getSuggestionsRoute);
};
