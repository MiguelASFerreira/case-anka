import { createUser } from "./create-user";
import bcrypt from "bcryptjs";

jest.mock("../lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

const { prisma } = require("../lib/prisma");
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe("createUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create a user successfully", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
      role: "ADVISOR" as const,
    };

    const hashedPassword = "hashedPassword";
    const createdUser = {
      id: "user-1",
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockBcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
    (prisma.user.create as jest.Mock).mockResolvedValue(createdUser);

    const result = await createUser(userData);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userData.email },
    });
    expect(mockBcrypt.hash).toHaveBeenCalledWith(userData.password, 10);
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
      },
    });
    expect(result).toEqual({ user: createdUser });
  });

  it("should throw error if user already exists", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
      role: "ADVISOR" as const,
    };

    const existingUser = {
      id: "user-1",
      name: "John Doe",
      email: "john@example.com",
      password: "hashedPassword",
      role: "ADVISOR" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(existingUser);

    await expect(createUser(userData)).rejects.toThrow(
      `User with email ${userData.email} already exists.`
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userData.email },
    });
    expect(mockBcrypt.hash).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it("should use default role when not provided", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
    };

    const hashedPassword = "hashedPassword";
    const createdUser = {
      id: "user-1",
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: "ADVISOR" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockBcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
    (prisma.user.create as jest.Mock).mockResolvedValue(createdUser);

    const result = await createUser({ ...userData, role: "ADVISOR" });

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: "ADVISOR",
      },
    });
    expect(result).toEqual({ user: createdUser });
  });

  it("should handle bcrypt hash error", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
      role: "ADVISOR" as const,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockBcrypt.hash as jest.Mock).mockRejectedValue(new Error("Hash error"));

    await expect(createUser(userData)).rejects.toThrow("Hash error");

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userData.email },
    });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it("should handle database error", async () => {
    const userData = {
      name: "John Doe",
      email: "john@example.com",
      password: "password123",
      role: "ADVISOR" as const,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockBcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
    (prisma.user.create as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(createUser(userData)).rejects.toThrow("Database error");

    expect(prisma.user.findUnique).toHaveBeenCalled();
    expect(mockBcrypt.hash).toHaveBeenCalled();
    expect(prisma.user.create).toHaveBeenCalled();
  });

  it("should throw error when user with email already exists", async () => {
    const userData = {
      name: "Existing User",
      email: "existing@example.com",
      password: "password123",
      role: "ADVISOR" as const,
    };

    const existingUser = {
      id: "existing-user-id",
      name: "Existing User",
      email: "existing@example.com",
      password: "hashedPassword",
      role: "ADVISOR",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(existingUser);

    await expect(createUser(userData)).rejects.toThrow(
      "User with email existing@example.com already exists."
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: userData.email },
    });

    expect(mockBcrypt.hash).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
