import { prisma } from "../lib/prisma";

interface DeleteInsuranceInput {
  id: string;
}

export async function deleteInsurance({ id }: DeleteInsuranceInput) {
  const existingInsurance = await prisma.insurance.findUnique({
    where: { id },
  });

  if (!existingInsurance) {
    throw new Error("Seguro não encontrado.");
  }

  await prisma.insurance.delete({
    where: { id },
  });

  return { success: true };
}
