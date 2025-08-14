import { updateGoal } from "./update-goal";

jest.mock("../lib/prisma", () => ({
  prisma: {
    goal: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("updateGoal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update goal successfully", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      name: "Aposentadoria Atualizada",
      targetValue: 600000,
      targetDate: "2045-01-01T00:00:00.000Z",
    };

    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: new Date("2040-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedGoal = {
      ...existingGoal,
      name: updateData.name,
      targetValue: updateData.targetValue,
      targetDate: new Date(updateData.targetDate),
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.update as jest.Mock).mockResolvedValue(updatedGoal);

    const result = await updateGoal(updateData);

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.update).toHaveBeenCalledWith({
      where: { id: goalId },
      data: {
        name: updateData.name,
        targetValue: updateData.targetValue,
        targetDate: new Date(updateData.targetDate),
      },
    });
    expect(result).toEqual({ goal: updatedGoal });
  });

  it("should update only provided fields", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      name: "Casa própria Atualizada",
    };

    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Casa própria",
      targetValue: 300000,
      targetDate: new Date("2030-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedGoal = {
      ...existingGoal,
      name: updateData.name,
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.update as jest.Mock).mockResolvedValue(updatedGoal);

    const result = await updateGoal(updateData);

    expect(prisma.goal.update).toHaveBeenCalledWith({
      where: { id: goalId },
      data: {
        name: updateData.name,
      },
    });
    expect(result).toEqual({ goal: updatedGoal });
  });

  it("should update targetValue only", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      targetValue: 350000,
    };

    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Casa própria",
      targetValue: 300000,
      targetDate: new Date("2030-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedGoal = {
      ...existingGoal,
      targetValue: updateData.targetValue,
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.update as jest.Mock).mockResolvedValue(updatedGoal);

    const result = await updateGoal(updateData);

    expect(prisma.goal.update).toHaveBeenCalledWith({
      where: { id: goalId },
      data: {
        targetValue: updateData.targetValue,
      },
    });
    expect(result).toEqual({ goal: updatedGoal });
  });

  it("should update targetDate only", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      targetDate: "2035-01-01T00:00:00.000Z",
    };

    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Casa própria",
      targetValue: 300000,
      targetDate: new Date("2030-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedGoal = {
      ...existingGoal,
      targetDate: new Date(updateData.targetDate),
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.update as jest.Mock).mockResolvedValue(updatedGoal);

    const result = await updateGoal(updateData);

    expect(prisma.goal.update).toHaveBeenCalledWith({
      where: { id: goalId },
      data: {
        targetDate: new Date(updateData.targetDate),
      },
    });
    expect(result).toEqual({ goal: updatedGoal });
  });

  it("should throw error if goal not found", async () => {
    const goalId = "nonexistent-goal";
    const updateData = {
      goalId,
      name: "Meta inexistente",
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(updateGoal(updateData)).rejects.toThrow(
      "Meta não encontrada."
    );

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.update).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      name: "Meta atualizada",
    };

    (prisma.goal.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(updateGoal(updateData)).rejects.toThrow("Database error");

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.update).not.toHaveBeenCalled();
  });

  it("should handle database error on update", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      name: "Meta atualizada",
    };

    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Meta original",
      targetValue: 100000,
      targetDate: new Date("2030-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.update as jest.Mock).mockRejectedValue(
      new Error("Update error")
    );

    await expect(updateGoal(updateData)).rejects.toThrow("Update error");

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.update).toHaveBeenCalledWith({
      where: { id: goalId },
      data: {
        name: updateData.name,
      },
    });
  });

  it("should handle invalid date format", async () => {
    const goalId = "goal-1";
    const updateData = {
      goalId,
      targetDate: "invalid-date",
    };

    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Meta original",
      targetValue: 100000,
      targetDate: new Date("2030-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedGoal = {
      ...existingGoal,
      targetDate: new Date(updateData.targetDate),
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.update as jest.Mock).mockResolvedValue(updatedGoal);

    const result = await updateGoal(updateData);

    expect(prisma.goal.update).toHaveBeenCalledWith({
      where: { id: goalId },
      data: {
        targetDate: expect.any(Date),
      },
    });
    expect(result).toEqual({ goal: updatedGoal });
  });
});
