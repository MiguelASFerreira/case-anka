import { prisma } from "../lib/prisma";

interface GetClientInsurancesInput {
  clientId: string;
}

export async function getClientInsurances({
  clientId,
}: GetClientInsurancesInput) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      insurances: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const insurances = client.insurances;
  const totalValue = insurances.reduce(
    (sum, insurance) => sum + insurance.value,
    0
  );

  const distribution = insurances.reduce((acc, insurance) => {
    const existing = acc.find((item) => item.type === insurance.type);
    if (existing) {
      existing.value += insurance.value;
    } else {
      acc.push({
        type: insurance.type,
        value: insurance.value,
        percentage: 0,
      });
    }
    return acc;
  }, [] as Array<{ type: string; value: number; percentage: number }>);

  distribution.forEach((item) => {
    item.percentage =
      totalValue > 0 ? Math.round((item.value / totalValue) * 100) : 0;
  });

  return {
    insurances,
    distribution,
    totalValue,
  };
}
