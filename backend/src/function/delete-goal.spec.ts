import { deleteGoal } from "./delete-goal";

jest.mock("../lib/prisma", () => ({
  prisma: {
    goal: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("deleteGoal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should delete goal successfully", async () => {
    const goalId = "goal-1";
    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: new Date("2040-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.delete as jest.Mock).mockResolvedValue(existingGoal);

    const result = await deleteGoal(goalId);

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.delete).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(result).toEqual({ success: true });
  });

  it("should throw error if goal not found", async () => {
    const goalId = "nonexistent-goal";

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(deleteGoal(goalId)).rejects.toThrow("Meta não encontrada.");

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.delete).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const goalId = "goal-1";

    (prisma.goal.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(deleteGoal(goalId)).rejects.toThrow("Database error");

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.delete).not.toHaveBeenCalled();
  });

  it("should handle database error on delete", async () => {
    const goalId = "goal-1";
    const existingGoal = {
      id: goalId,
      clientId: "client-1",
      name: "Aposentadoria",
      targetValue: 500000,
      targetDate: new Date("2040-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.goal.findUnique as jest.Mock).mockResolvedValue(existingGoal);
    (prisma.goal.delete as jest.Mock).mockRejectedValue(
      new Error("Delete error")
    );

    await expect(deleteGoal(goalId)).rejects.toThrow("Delete error");

    expect(prisma.goal.findUnique).toHaveBeenCalledWith({
      where: { id: goalId },
    });
    expect(prisma.goal.delete).toHaveBeenCalledWith({
      where: { id: goalId },
    });
  });
});
