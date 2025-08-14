import { prisma } from "../lib/prisma";

interface UpdateWalletInput {
  clientId: string;
  totalWealth: number;
  assetClasses?: Record<string, number>;
}

function calculateAlignment(assetClasses?: Record<string, number>): number {
  if (!assetClasses || Object.keys(assetClasses).length === 0) {
    return 0;
  }

  const totalAllocation = Object.values(assetClasses).reduce(
    (sum, value) => sum + value,
    0
  );

  if (totalAllocation === 0) {
    return 0;
  }

  const idealAllocation = {
    "renda-fixa": 40,
    acoes: 35,
    "fundos-imobiliarios": 15,
    internacional: 10,
  };

  let alignmentScore = 0;
  let totalWeight = 0;

  for (const [assetClass, allocation] of Object.entries(assetClasses)) {
    const percentage = (allocation / totalAllocation) * 100;
    const ideal =
      idealAllocation[assetClass as keyof typeof idealAllocation] || 0;

    if (ideal > 0) {
      const deviation = Math.abs(percentage - ideal);
      const classAlignment = Math.max(0, 100 - deviation * 2);
      alignmentScore += classAlignment * (ideal / 100);
      totalWeight += ideal / 100;
    }
  }

  return totalWeight > 0 ? alignmentScore / totalWeight / 100 : 0;
}

export async function updateWallet({
  clientId,
  totalWealth,
  assetClasses,
}: UpdateWalletInput) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  await prisma.client.update({
    where: { id: clientId },
    data: { totalWealth },
  });

  const alignment = calculateAlignment(assetClasses);

  const wallet = await prisma.wallet.upsert({
    where: { clientId },
    create: {
      clientId,
      alignment,
      assetClasses: assetClasses || {},
    },
    update: {
      alignment,
      assetClasses: assetClasses || {},
    },
  });

  return { wallet };
}
