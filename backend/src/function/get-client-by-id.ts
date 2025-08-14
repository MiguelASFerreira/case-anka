import { prisma } from "../lib/prisma";

interface GetClientByIdInput {
  clientId: string;
}

export async function getClientById({ clientId }: GetClientByIdInput) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      wallet: true,
      goals: {
        orderBy: {
          createdAt: "desc",
        },
      },
      insurances: {
        orderBy: {
          createdAt: "desc",
        },
      },
      simulations: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          events: {
            include: {
              event: true,
            },
          },
        },
      },
    },
  });

  if (!client) {
    throw new Error("Cliente não encontrado");
  }

  const clientWithAlignment = {
    ...client,
    alignment: client.wallet?.alignment || 0,
    alignmentPercentage: Math.round((client.wallet?.alignment || 0) * 100),
  };

  return {
    client: clientWithAlignment,
  };
}
