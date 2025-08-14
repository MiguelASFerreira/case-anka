import { prisma } from "../lib/prisma";

export async function getClientGoals(clientId: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const goals = await prisma.goal.findMany({
    where: { clientId },
    orderBy: { createdAt: "desc" },
  });

  return { goals };
}
