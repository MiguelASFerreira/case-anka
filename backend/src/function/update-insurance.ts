import { prisma } from "../lib/prisma";

interface UpdateInsuranceInput {
  id: string;
  type?: string;
  value?: number;
}

export async function updateInsurance({
  id,
  type,
  value,
}: UpdateInsuranceInput) {
  const existingInsurance = await prisma.insurance.findUnique({
    where: { id },
  });

  if (!existingInsurance) {
    throw new Error("Seguro não encontrado.");
  }

  const insurance = await prisma.insurance.update({
    where: { id },
    data: {
      ...(type !== undefined && { type }),
      ...(value !== undefined && { value }),
    },
  });

  return { insurance };
}
