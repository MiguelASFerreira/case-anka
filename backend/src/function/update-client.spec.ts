import { updateClient } from "./update-client";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("updateClient", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update client successfully", async () => {
    const clientId = "client-1";
    const updateData = {
      clientId,
      name: "João Silva Atualizado",
      age: 36,
      totalWealth: 120000,
    };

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
      name: updateData.name,
      age: updateData.age,
      totalWealth: updateData.totalWealth,
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValueOnce(
      existingClient
    );
    (prisma.client.update as jest.Mock).mockResolvedValue(updatedClient);

    const result = await updateClient(updateData);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).toHaveBeenCalledWith({
      where: { id: clientId },
      data: {
        name: updateData.name,
        age: updateData.age,
        totalWealth: updateData.totalWealth,
      },
      include: {
        wallet: true,
        goals: true,
        insurances: true,
        simulations: true,
      },
    });
    expect(result).toEqual({ client: updatedClient });
  });

  it("should update client email when it is different and available", async () => {
    const clientId = "client-1";
    const updateData = {
      clientId,
      email: "novo-email@example.com",
    };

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
      email: updateData.email,
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock)
      .mockResolvedValueOnce(existingClient)
      .mockResolvedValueOnce(null);
    (prisma.client.update as jest.Mock).mockResolvedValue(updatedClient);

    const result = await updateClient(updateData);

    expect(prisma.client.findUnique).toHaveBeenCalledTimes(2);
    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { email: updateData.email },
    });
    expect(result).toEqual({ client: updatedClient });
  });

  it("should not check email availability when email is the same", async () => {
    const clientId = "client-1";
    const updateData = {
      clientId,
      email: "joao@example.com",
      name: "João Silva Atualizado",
    };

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
      name: updateData.name,
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValueOnce(
      existingClient
    );
    (prisma.client.update as jest.Mock).mockResolvedValue(updatedClient);

    const result = await updateClient(updateData);

    expect(prisma.client.findUnique).toHaveBeenCalledTimes(1);
    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(result).toEqual({ client: updatedClient });
  });

  it("should throw error if client not found", async () => {
    const clientId = "nonexistent-client";
    const updateData = {
      clientId,
      name: "João Silva",
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(updateClient(updateData)).rejects.toThrow(
      "Cliente não encontrado"
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).not.toHaveBeenCalled();
  });

  it("should throw error if email already exists for another client", async () => {
    const clientId = "client-1";
    const updateData = {
      clientId,
      email: "existing@example.com",
    };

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

    const existingEmailClient = {
      id: "client-2",
      name: "Maria Santos",
      email: "existing@example.com",
      age: 28,
      status: "ACTIVE",
      familyProfile: "Solteira",
      totalWealth: 50000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock)
      .mockResolvedValueOnce(existingClient)
      .mockResolvedValueOnce(existingEmailClient);

    await expect(updateClient(updateData)).rejects.toThrow(
      `Cliente com email ${updateData.email} já existe.`
    );

    expect(prisma.client.findUnique).toHaveBeenCalledTimes(2);
    expect(prisma.client.update).not.toHaveBeenCalled();
  });

  it("should update only provided fields", async () => {
    const clientId = "client-1";
    const updateData = {
      clientId,
      familyProfile: "Divorciado",
      status: "INACTIVE" as const,
    };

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
      familyProfile: updateData.familyProfile,
      status: updateData.status,
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValueOnce(
      existingClient
    );
    (prisma.client.update as jest.Mock).mockResolvedValue(updatedClient);

    const result = await updateClient(updateData);

    expect(prisma.client.update).toHaveBeenCalledWith({
      where: { id: clientId },
      data: {
        familyProfile: updateData.familyProfile,
        status: updateData.status,
      },
      include: {
        wallet: true,
        goals: true,
        insurances: true,
        simulations: true,
      },
    });
    expect(result).toEqual({ client: updatedClient });
  });

  it("should handle database error", async () => {
    const clientId = "client-1";
    const updateData = {
      clientId,
      name: "João Silva Atualizado",
    };

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(updateClient(updateData)).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
    });
    expect(prisma.client.update).not.toHaveBeenCalled();
  });
});
