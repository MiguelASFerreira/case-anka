import { getClientById } from "./get-client-by-id";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClientById", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return client with alignment data", async () => {
    const clientId = "client-1";
    const mockClient = {
      id: clientId,
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      status: "ACTIVE",
      familyProfile: "Casal com filhos",
      totalWealth: 100000,
      createdAt: new Date(),
      updatedAt: new Date(),
      wallet: {
        id: "wallet-1",
        clientId: clientId,
        alignment: 0.75,
        assetClasses: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      goals: [
        {
          id: "goal-1",
          clientId: clientId,
          name: "Aposentadoria",
          targetValue: 500000,
          targetDate: new Date("2040-01-01"),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      insurances: [
        {
          id: "insurance-1",
          clientId: clientId,
          type: "Vida",
          value: 200000,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      simulations: [
        {
          id: "simulation-1",
          clientId: clientId,
          name: "Simulação 1",
          projectionData: {},
          assumedRate: 0.08,
          createdAt: new Date(),
          events: [],
        },
      ],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);

    const result = await getClientById({ clientId });

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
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

    expect(result).toEqual({
      client: {
        ...mockClient,
        alignment: 0.75,
        alignmentPercentage: 75,
      },
    });
  });

  it("should return client with zero alignment when wallet is null", async () => {
    const clientId = "client-2";
    const mockClient = {
      id: clientId,
      name: "Maria Santos",
      email: "maria@example.com",
      age: 28,
      status: "ACTIVE",
      familyProfile: "Solteira",
      totalWealth: 50000,
      createdAt: new Date(),
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);

    const result = await getClientById({ clientId });

    expect(result).toEqual({
      client: {
        ...mockClient,
        alignment: 0,
        alignmentPercentage: 0,
      },
    });
  });

  it("should return client with zero alignment when wallet alignment is undefined", async () => {
    const clientId = "client-3";
    const mockClient = {
      id: clientId,
      name: "Pedro Costa",
      email: "pedro@example.com",
      age: 42,
      status: "ACTIVE",
      familyProfile: "Casado",
      totalWealth: 75000,
      createdAt: new Date(),
      updatedAt: new Date(),
      wallet: {
        id: "wallet-2",
        clientId: clientId,
        alignment: undefined,
        assetClasses: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);

    const result = await getClientById({ clientId });

    expect(result).toEqual({
      client: {
        ...mockClient,
        alignment: 0,
        alignmentPercentage: 0,
      },
    });
  });

  it("should throw error if client not found", async () => {
    const clientId = "nonexistent-client";

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(getClientById({ clientId })).rejects.toThrow(
      "Cliente não encontrado"
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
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
  });

  it("should handle database error", async () => {
    const clientId = "client-1";

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getClientById({ clientId })).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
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
  });
});
