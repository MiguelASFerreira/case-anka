import { createGoal } from "./create-goal";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
    goal: {
      create: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("createGoal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create goal successfully", async () => {
    const goalData = {
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: "2040-01-01T00:00:00.000Z",
    };

    const mockClient = {
      id: goalData.clientId,
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      status: "ACTIVE",
      familyProfile: "Casal com filhos",
      totalWealth: 100000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockGoal = {
      id: "goal-1",
      clientId: goalData.clientId,
      name: goalData.name,
      targetValue: goalData.targetValue,
      targetDate: new Date(goalData.targetDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.goal.create as jest.Mock).mockResolvedValue(mockGoal);

    const result = await createGoal(goalData);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: goalData.clientId },
    });
    expect(prisma.goal.create).toHaveBeenCalledWith({
      data: {
        clientId: goalData.clientId,
        name: goalData.name,
        targetValue: goalData.targetValue,
        targetDate: new Date(goalData.targetDate),
      },
    });
    expect(result).toEqual({ goal: mockGoal });
  });

  it("should throw error if client not found", async () => {
    const goalData = {
      clientId: "nonexistent-client",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: "2040-01-01T00:00:00.000Z",
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(createGoal(goalData)).rejects.toThrow(
      "Cliente não encontrado."
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: goalData.clientId },
    });
    expect(prisma.goal.create).not.toHaveBeenCalled();
  });

  it("should handle database error on client lookup", async () => {
    const goalData = {
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: "2040-01-01T00:00:00.000Z",
    };

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(createGoal(goalData)).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: goalData.clientId },
    });
    expect(prisma.goal.create).not.toHaveBeenCalled();
  });

  it("should handle database error on goal creation", async () => {
    const goalData = {
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: "2040-01-01T00:00:00.000Z",
    };

    const mockClient = {
      id: goalData.clientId,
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
    (prisma.goal.create as jest.Mock).mockRejectedValue(
      new Error("Goal creation error")
    );

    await expect(createGoal(goalData)).rejects.toThrow("Goal creation error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: goalData.clientId },
    });
    expect(prisma.goal.create).toHaveBeenCalledWith({
      data: {
        clientId: goalData.clientId,
        name: goalData.name,
        targetValue: goalData.targetValue,
        targetDate: new Date(goalData.targetDate),
      },
    });
  });

  it("should handle invalid date format", async () => {
    const goalData = {
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: "invalid-date",
    };

    const mockClient = {
      id: goalData.clientId,
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      status: "ACTIVE",
      familyProfile: "Casal com filhos",
      totalWealth: 100000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockGoal = {
      id: "goal-1",
      clientId: goalData.clientId,
      name: goalData.name,
      targetValue: goalData.targetValue,
      targetDate: new Date(goalData.targetDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.goal.create as jest.Mock).mockResolvedValue(mockGoal);

    await createGoal(goalData);

    const expectedCall = {
      data: {
        clientId: goalData.clientId,
        name: goalData.name,
        targetValue: goalData.targetValue,
        targetDate: expect.any(Date),
      },
    };

    expect(prisma.goal.create).toHaveBeenCalledWith(expectedCall);
  });
});
