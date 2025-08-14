import { authenticateUser } from "./authenticate-user";
import bcrypt from "bcryptjs";

jest.mock("../lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
}));

const { prisma } = require("../lib/prisma");
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe("authenticateUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should authenticate user successfully", async () => {
    const userInput = {
      email: "john@example.com",
      password: "password123",
    };

    const user = {
      id: "user-1",
      name: "John Doe",
      email: userInput.email,
      password: "hashedPassword",
      role: "ADVISOR",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(user);
    (mockBcrypt.compare as jest.Mock).mockResolvedValue(true);

    const result = await authenticateUser(userInput);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userInput.email },
    });
    expect(mockBcrypt.compare).toHaveBeenCalledWith(
      userInput.password,
      user.password
    );
    expect(result).toEqual({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  });

  it("should throw error if user does not exist", async () => {
    const userInput = {
      email: "nonexistent@example.com",
      password: "password123",
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(authenticateUser(userInput)).rejects.toThrow(
      "Credenciais inválidas."
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userInput.email },
    });
    expect(mockBcrypt.compare).not.toHaveBeenCalled();
  });

  it("should throw error if password is invalid", async () => {
    const userInput = {
      email: "john@example.com",
      password: "wrongpassword",
    };

    const user = {
      id: "user-1",
      name: "John Doe",
      email: userInput.email,
      password: "hashedPassword",
      role: "ADVISOR",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(user);
    (mockBcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(authenticateUser(userInput)).rejects.toThrow(
      "Credenciais inválidas."
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userInput.email },
    });
    expect(mockBcrypt.compare).toHaveBeenCalledWith(
      userInput.password,
      user.password
    );
  });

  it("should handle database error", async () => {
    const userInput = {
      email: "john@example.com",
      password: "password123",
    };

    (prisma.user.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(authenticateUser(userInput)).rejects.toThrow("Database error");

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userInput.email },
    });
    expect(mockBcrypt.compare).not.toHaveBeenCalled();
  });

  it("should handle bcrypt error", async () => {
    const userInput = {
      email: "john@example.com",
      password: "password123",
    };

    const user = {
      id: "user-1",
      name: "John Doe",
      email: userInput.email,
      password: "hashedPassword",
      role: "ADVISOR",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(user);
    (mockBcrypt.compare as jest.Mock).mockRejectedValue(
      new Error("Compare error")
    );

    await expect(authenticateUser(userInput)).rejects.toThrow("Compare error");

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userInput.email },
    });
    expect(mockBcrypt.compare).toHaveBeenCalledWith(
      userInput.password,
      user.password
    );
  });
});
