import { createInsurance } from "./create-insurance";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
    insurance: {
      create: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("createInsurance", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create insurance successfully", async () => {
    const insuranceData = {
      clientId: "client-1",
      type: "Vida",
      value: 200000,
    };

    const mockClient = {
      id: insuranceData.clientId,
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      status: "ACTIVE",
      familyProfile: "Casal com filhos",
      totalWealth: 100000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockInsurance = {
      id: "insurance-1",
      clientId: insuranceData.clientId,
      type: insuranceData.type,
      value: insuranceData.value,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.insurance.create as jest.Mock).mockResolvedValue(mockInsurance);

    const result = await createInsurance(insuranceData);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceData.clientId },
    });
    expect(prisma.insurance.create).toHaveBeenCalledWith({
      data: {
        clientId: insuranceData.clientId,
        type: insuranceData.type,
        value: insuranceData.value,
      },
    });
    expect(result).toEqual({ insurance: mockInsurance });
  });

  it("should throw error if client not found", async () => {
    const insuranceData = {
      clientId: "nonexistent-client",
      type: "Vida",
      value: 200000,
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(createInsurance(insuranceData)).rejects.toThrow(
      "Cliente não encontrado."
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceData.clientId },
    });
    expect(prisma.insurance.create).not.toHaveBeenCalled();
  });

  it("should handle database error on client lookup", async () => {
    const insuranceData = {
      clientId: "client-1",
      type: "Vida",
      value: 200000,
    };

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(createInsurance(insuranceData)).rejects.toThrow(
      "Database error"
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceData.clientId },
    });
    expect(prisma.insurance.create).not.toHaveBeenCalled();
  });

  it("should handle database error on insurance creation", async () => {
    const insuranceData = {
      clientId: "client-1",
      type: "Vida",
      value: 200000,
    };

    const mockClient = {
      id: insuranceData.clientId,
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
    (prisma.insurance.create as jest.Mock).mockRejectedValue(
      new Error("Insurance creation error")
    );

    await expect(createInsurance(insuranceData)).rejects.toThrow(
      "Insurance creation error"
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceData.clientId },
    });
    expect(prisma.insurance.create).toHaveBeenCalledWith({
      data: {
        clientId: insuranceData.clientId,
        type: insuranceData.type,
        value: insuranceData.value,
      },
    });
  });
});
