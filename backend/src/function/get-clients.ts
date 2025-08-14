import { prisma } from "../lib/prisma";

interface GetClientsInput {
  page?: number;
  limit?: number;
  status?: "ACTIVE" | "INACTIVE";
}

export async function getClients({
  page = 1,
  limit = 20,
  status,
}: GetClientsInput = {}) {
  const skip = (page - 1) * limit;

  const where = status ? { status } : {};

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip,
      take: limit,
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
        _count: {
          select: {
            simulations: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.client.count({ where }),
  ]);

  const clientsWithAlignment = clients.map((client) => ({
    ...client,
    alignment: client.wallet?.alignment || 0,
    alignmentPercentage: Math.round((client.wallet?.alignment || 0) * 100),
  }));

  return {
    clients: clientsWithAlignment,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrevious: page > 1,
    },
  };
}
