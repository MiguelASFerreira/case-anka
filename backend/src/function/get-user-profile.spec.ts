import { getUserProfile } from "./get-user-profile";

jest.mock("../lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getUserProfile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return user profile successfully", async () => {
    const userId = "user-1";
    const mockUser = {
      id: userId,
      name: "João Silva",
      email: "joao@example.com",
      role: "ADVISOR",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const result = await getUserProfile({ userId });

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    expect(result).toEqual({ user: mockUser });
  });

  it("should throw error if user not found", async () => {
    const userId = "nonexistent-user";

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(getUserProfile({ userId })).rejects.toThrow(
      "Usuário não encontrado"
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  });

  it("should handle database error", async () => {
    const userId = "user-1";

    (prisma.user.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getUserProfile({ userId })).rejects.toThrow("Database error");

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  });
});
