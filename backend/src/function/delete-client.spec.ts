import { deleteClient } from "./delete-client";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("deleteClient", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should mark client as inactive successfully", async () => {
    const clientId = "client-1";
    const existingClient = {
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

    const updatedClient = {
      ...existingClient,
      status: "INACTIVE",
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(existingClient);
    (prisma.client.update as jest.Mock).mockResolvedValue(updatedClient);

    const result = await deleteClient({ clientId });

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).toHaveBeenCalledWith({
      where: { id: clientId },
      data: {
        status: "INACTIVE",
      },
    });
    expect(result).toEqual({ client: updatedClient });
  });

  it("should throw error if client not found", async () => {
    const clientId = "nonexistent-client";

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(deleteClient({ clientId })).rejects.toThrow(
      "Cliente não encontrado"
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const clientId = "client-1";

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(deleteClient({ clientId })).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).not.toHaveBeenCalled();
  });

  it("should handle database error on update", async () => {
    const clientId = "client-1";
    const existingClient = {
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

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(existingClient);
    (prisma.client.update as jest.Mock).mockRejectedValue(
      new Error("Update error")
    );

    await expect(deleteClient({ clientId })).rejects.toThrow("Update error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).toHaveBeenCalledWith({
      where: { id: clientId },
      data: {
        status: "INACTIVE",
      },
    });
  });
});
