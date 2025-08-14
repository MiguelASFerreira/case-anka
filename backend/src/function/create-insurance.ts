import { prisma } from "../lib/prisma";

interface CreateInsuranceInput {
  clientId: string;
  type: string;
  value: number;
}

export async function createInsurance({
  clientId,
  type,
  value,
}: CreateInsuranceInput) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const insurance = await prisma.insurance.create({
    data: {
      clientId,
      type,
      value,
    },
  });

  return { insurance };
}
