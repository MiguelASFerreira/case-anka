import { prisma } from "../lib/prisma";

interface UpdateGoalInput {
  goalId: string;
  name?: string;
  targetValue?: number;
  targetDate?: string;
}

export async function updateGoal({
  goalId,
  name,
  targetValue,
  targetDate,
}: UpdateGoalInput) {
  const existingGoal = await prisma.goal.findUnique({
    where: { id: goalId },
  });

  if (!existingGoal) {
    throw new Error("Meta não encontrada.");
  }

  const updateData: any = {};

  if (name !== undefined) updateData.name = name;
  if (targetValue !== undefined) updateData.targetValue = targetValue;
  if (targetDate !== undefined) updateData.targetDate = new Date(targetDate);

  const goal = await prisma.goal.update({
    where: { id: goalId },
    data: updateData,
  });

  return { goal };
}
