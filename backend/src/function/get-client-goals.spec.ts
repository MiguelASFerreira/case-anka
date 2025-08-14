import { getClientGoals } from "./get-client-goals";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
    goal: {
      findMany: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClientGoals", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return client goals successfully", async () => {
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
    };

    const mockGoals = [
      {
        id: "goal-1",
        clientId: clientId,
        name: "Aposentadoria",
        targetValue: 500000,
        targetDate: new Date("2040-01-01"),
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
      {
        id: "goal-2",
        clientId: clientId,
        name: "Casa própria",
        targetValue: 300000,
        targetDate: new Date("2030-01-01"),
        createdAt: new Date("2024-01-10"),
        updatedAt: new Date("2024-01-10"),
      },
    ];

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.goal.findMany as jest.Mock).mockResolvedValue(mockGoals);

    const result = await getClientGoals(clientId);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.goal.findMany).toHaveBeenCalledWith({
      where: { clientId },
      orderBy: { createdAt: "desc" },
    });
    expect(result).toEqual({ goals: mockGoals });
  });

  it("should return empty goals array when client has no goals", async () => {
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
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.goal.findMany as jest.Mock).mockResolvedValue([]);

    const result = await getClientGoals(clientId);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.goal.findMany).toHaveBeenCalledWith({
      where: { clientId },
      orderBy: { createdAt: "desc" },
    });
    expect(result).toEqual({ goals: [] });
  });

  it("should throw error if client not found", async () => {
    const clientId = "nonexistent-client";

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(getClientGoals(clientId)).rejects.toThrow(
      "Cliente não encontrado."
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.goal.findMany).not.toHaveBeenCalled();
  });

  it("should handle database error on client lookup", async () => {
    const clientId = "client-1";

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getClientGoals(clientId)).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.goal.findMany).not.toHaveBeenCalled();
  });

  it("should handle database error on goals lookup", async () => {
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
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.goal.findMany as jest.Mock).mockRejectedValue(
      new Error("Goals lookup error")
    );

    await expect(getClientGoals(clientId)).rejects.toThrow(
      "Goals lookup error"
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.goal.findMany).toHaveBeenCalledWith({
      where: { clientId },
      orderBy: { createdAt: "desc" },
    });
  });
});
