import { prisma } from "../lib/prisma";

export async function deleteGoal(goalId: string) {
  const existingGoal = await prisma.goal.findUnique({
    where: { id: goalId },
  });

  if (!existingGoal) {
    throw new Error("Meta não encontrada.");
  }

  await prisma.goal.delete({
    where: { id: goalId },
  });

  return { success: true };
}
