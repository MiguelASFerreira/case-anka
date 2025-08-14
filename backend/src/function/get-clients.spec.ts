import { getClients } from "./get-clients";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClients", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return clients with default pagination", async () => {
    const mockClients = [
      {
        id: "client-1",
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
          alignment: 0.75,
        },
        goals: [],
        insurances: [],
        _count: {
          simulations: 2,
        },
      },
      {
        id: "client-2",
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
        _count: {
          simulations: 0,
        },
      },
    ];

    const totalCount = 2;

    (prisma.client.findMany as jest.Mock).mockResolvedValue(mockClients);
    (prisma.client.count as jest.Mock).mockResolvedValue(totalCount);

    const result = await getClients();

    expect(prisma.client.findMany).toHaveBeenCalledWith({
      where: {},
      skip: 0,
      take: 20,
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
    });

    expect(prisma.client.count).toHaveBeenCalledWith({ where: {} });

    expect(result).toEqual({
      clients: [
        {
          ...mockClients[0],
          alignment: 0.75,
          alignmentPercentage: 75,
        },
        {
          ...mockClients[1],
          alignment: 0,
          alignmentPercentage: 0,
        },
      ],
      pagination: {
        page: 1,
        limit: 20,
        total: 2,
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      },
    });
  });

  it("should return clients with custom pagination", async () => {
    const mockClients = [
      {
        id: "client-1",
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
          alignment: 0.5,
        },
        goals: [],
        insurances: [],
        _count: {
          simulations: 1,
        },
      },
    ];

    const totalCount = 25;

    (prisma.client.findMany as jest.Mock).mockResolvedValue(mockClients);
    (prisma.client.count as jest.Mock).mockResolvedValue(totalCount);

    const result = await getClients({ page: 2, limit: 10 });

    expect(prisma.client.findMany).toHaveBeenCalledWith({
      where: {},
      skip: 10,
      take: 10,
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
    });

    expect(result.pagination).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNext: true,
      hasPrevious: true,
    });
  });

  it("should filter clients by status", async () => {
    const mockClients = [
      {
        id: "client-1",
        name: "João Silva",
        email: "joao@example.com",
        age: 35,
        status: "ACTIVE",
        familyProfile: "Casal com filhos",
        totalWealth: 100000,
        createdAt: new Date(),
        updatedAt: new Date(),
        wallet: null,
        goals: [],
        insurances: [],
        _count: {
          simulations: 0,
        },
      },
    ];

    const totalCount = 1;

    (prisma.client.findMany as jest.Mock).mockResolvedValue(mockClients);
    (prisma.client.count as jest.Mock).mockResolvedValue(totalCount);

    const result = await getClients({ status: "ACTIVE" });

    expect(prisma.client.findMany).toHaveBeenCalledWith({
      where: { status: "ACTIVE" },
      skip: 0,
      take: 20,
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
    });

    expect(prisma.client.count).toHaveBeenCalledWith({
      where: { status: "ACTIVE" },
    });
  });

  it("should handle empty results", async () => {
    (prisma.client.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.client.count as jest.Mock).mockResolvedValue(0);

    const result = await getClients();

    expect(result).toEqual({
      clients: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrevious: false,
      },
    });
  });

  it("should handle database error", async () => {
    (prisma.client.findMany as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getClients()).rejects.toThrow("Database error");

    expect(prisma.client.findMany).toHaveBeenCalled();
  });
});
