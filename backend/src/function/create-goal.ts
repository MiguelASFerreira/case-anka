import { prisma } from "../lib/prisma";

interface CreateGoalInput {
  clientId: string;
  name: string;
  targetValue: number;
  targetDate: string;
}

export async function createGoal({
  clientId,
  name,
  targetValue,
  targetDate,
}: CreateGoalInput) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const goal = await prisma.goal.create({
    data: {
      clientId,
      name,
      targetValue,
      targetDate: new Date(targetDate),
    },
  });

  return { goal };
}
