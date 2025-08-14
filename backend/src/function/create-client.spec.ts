import { createClient } from "./create-client";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("createClient", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create a client successfully", async () => {
    const clientData = {
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      familyProfile: "Casal com filhos",
      totalWealth: 100000,
      status: "ACTIVE" as const,
    };

    const createdClient = {
      id: "client-1",
      ...clientData,
      createdAt: new Date(),
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.client.create as jest.Mock).mockResolvedValue(createdClient);

    const result = await createClient(clientData);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { email: clientData.email },
    });
    expect(prisma.client.create).toHaveBeenCalledWith({
      data: {
        name: clientData.name,
        email: clientData.email,
        age: clientData.age,
        familyProfile: clientData.familyProfile,
        totalWealth: clientData.totalWealth,
        status: clientData.status,
      },
      include: {
        wallet: true,
        goals: true,
        insurances: true,
        simulations: true,
      },
    });
    expect(result).toEqual({ client: createdClient });
  });

  it("should create client with default values", async () => {
    const clientData = {
      name: "Maria Santos",
      email: "maria@example.com",
      age: 28,
      familyProfile: "Solteira",
    };

    const createdClient = {
      id: "client-2",
      ...clientData,
      totalWealth: 0,
      status: "ACTIVE",
      createdAt: new Date(),
      updatedAt: new Date(),
      wallet: null,
      goals: [],
      insurances: [],
      simulations: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.client.create as jest.Mock).mockResolvedValue(createdClient);

    const result = await createClient(clientData);

    expect(prisma.client.create).toHaveBeenCalledWith({
      data: {
        name: clientData.name,
        email: clientData.email,
        age: clientData.age,
        familyProfile: clientData.familyProfile,
        totalWealth: 0,
        status: "ACTIVE",
      },
      include: {
        wallet: true,
        goals: true,
        insurances: true,
        simulations: true,
      },
    });
    expect(result).toEqual({ client: createdClient });
  });

  it("should throw error if client already exists", async () => {
    const clientData = {
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      familyProfile: "Casal com filhos",
    };

    const existingClient = {
      id: "client-1",
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      familyProfile: "Casal com filhos",
      totalWealth: 50000,
      status: "ACTIVE",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(existingClient);

    await expect(createClient(clientData)).rejects.toThrow(
      `Cliente com email ${clientData.email} já existe.`
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { email: clientData.email },
    });
    expect(prisma.client.create).not.toHaveBeenCalled();
  });

  it("should handle database error", async () => {
    const clientData = {
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      familyProfile: "Casal com filhos",
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.client.create as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(createClient(clientData)).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { email: clientData.email },
    });
    expect(prisma.client.create).toHaveBeenCalled();
  });
});
