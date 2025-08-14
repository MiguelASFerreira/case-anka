import { prisma } from "../lib/prisma";

function getAlignmentCategory(
  alignmentPercentage: number
): "verde" | "amarelo-claro" | "amarelo-escuro" | "vermelho" {
  if (alignmentPercentage > 90) return "verde";
  if (alignmentPercentage >= 70) return "amarelo-claro";
  if (alignmentPercentage >= 50) return "amarelo-escuro";
  return "vermelho";
}

export async function getClientWallet(clientId: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      wallet: true,
    },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  if (!client.wallet) {
    const wallet = await prisma.wallet.create({
      data: {
        clientId,
        alignment: 0,
        assetClasses: {},
      },
    });

    return {
      wallet: {
        ...wallet,
        alignmentPercentage: 0,
        alignmentCategory: getAlignmentCategory(0),
      },
    };
  }

  const alignmentPercentage = Math.round(client.wallet.alignment * 100);
  const alignmentCategory = getAlignmentCategory(alignmentPercentage);

  return {
    wallet: {
      ...client.wallet,
      alignmentPercentage,
      alignmentCategory,
    },
  };
}
