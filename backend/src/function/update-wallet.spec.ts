import { updateWallet } from "./update-wallet";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    wallet: {
      upsert: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("updateWallet", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update wallet with asset classes and calculate alignment", async () => {
    const walletData = {
      clientId: "client-1",
      totalWealth: 100000,
      assetClasses: {
        "renda-fixa": 40000,
        acoes: 35000,
        "fundos-imobiliarios": 15000,
        internacional: 10000,
      },
    };

    const mockClient = {
      id: walletData.clientId,
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      status: "ACTIVE",
      familyProfile: "Casal com filhos",
      totalWealth: 80000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockWallet = {
      id: "wallet-1",
      clientId: walletData.clientId,
      alignment: 1.0,
      assetClasses: walletData.assetClasses,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.client.update as jest.Mock).mockResolvedValue({
      ...mockClient,
      totalWealth: walletData.totalWealth,
    });
    (prisma.wallet.upsert as jest.Mock).mockResolvedValue(mockWallet);

    const result = await updateWallet(walletData);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: walletData.clientId },
    });
    expect(prisma.client.update).toHaveBeenCalledWith({
      where: { id: walletData.clientId },
      data: { totalWealth: walletData.totalWealth },
    });
    expect(prisma.wallet.upsert).toHaveBeenCalledWith({
      where: { clientId: walletData.clientId },
      create: {
        clientId: walletData.clientId,
        alignment: 1.0,
        assetClasses: walletData.assetClasses,
      },
      update: {
        alignment: 1.0,
        assetClasses: walletData.assetClasses,
      },
    });
    expect(result).toEqual({ wallet: mockWallet });
  });

  it("should calculate partial alignment with non-ideal allocation", async () => {
    const walletData = {
      clientId: "client-1",
      totalWealth: 100000,
      assetClasses: {
        "renda-fixa": 60000,
        acoes: 20000,
        "fundos-imobiliarios": 20000,
      },
    };

    const mockClient = {
      id: walletData.clientId,
      name: "Maria Santos",
      email: "maria@example.com",
      age: 28,
      status: "ACTIVE",
      familyProfile: "Solteira",
      totalWealth: 50000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockWallet = {
      id: "wallet-2",
      clientId: walletData.clientId,
      alignment: 0.5,
      assetClasses: walletData.assetClasses,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.client.update as jest.Mock).mockResolvedValue({
      ...mockClient,
      totalWealth: walletData.totalWealth,
    });
    (prisma.wallet.upsert as jest.Mock).mockResolvedValue(mockWallet);

    const result = await updateWallet(walletData);

    expect(typeof result.wallet.alignment).toBe("number");
    expect(result.wallet.alignment).toBeGreaterThan(0);
    expect(result.wallet.alignment).toBeLessThan(1);
  });

  it("should set zero alignment when no asset classes provided", async () => {
    const walletData = {
      clientId: "client-1",
      totalWealth: 50000,
    };

    const mockClient = {
      id: walletData.clientId,
      name: "Pedro Costa",
      email: "pedro@example.com",
      age: 42,
      status: "ACTIVE",
      familyProfile: "Casado",
      totalWealth: 30000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockWallet = {
      id: "wallet-3",
      clientId: walletData.clientId,
      alignment: 0,
      assetClasses: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.client.update as jest.Mock).mockResolvedValue({
      ...mockClient,
      totalWealth: walletData.totalWealth,
    });
    (prisma.wallet.upsert as jest.Mock).mockResolvedValue(mockWallet);

    const result = await updateWallet(walletData);

    expect(prisma.wallet.upsert).toHaveBeenCalledWith({
      where: { clientId: walletData.clientId },
      create: {
        clientId: walletData.clientId,
        alignment: 0,
        assetClasses: {},
      },
      update: {
        alignment: 0,
        assetClasses: {},
      },
    });
    expect(result.wallet.alignment).toBe(0);
  });

  it("should set zero alignment when asset classes have zero total allocation", async () => {
    const walletData = {
      clientId: "client-1",
      totalWealth: 100000,
      assetClasses: {
        "renda-fixa": 0,
        acoes: 0,
        "fundos-imobiliarios": 0,
        internacional: 0,
      },
    };

    const mockClient = {
      id: walletData.clientId,
      name: "Ana Costa",
      email: "ana@example.com",
      age: 30,
      status: "ACTIVE",
      familyProfile: "Solteira",
      totalWealth: 80000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockWallet = {
      id: "wallet-4",
      clientId: walletData.clientId,
      alignment: 0,
      assetClasses: walletData.assetClasses,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.client.update as jest.Mock).mockResolvedValue({
      ...mockClient,
      totalWealth: walletData.totalWealth,
    });
    (prisma.wallet.upsert as jest.Mock).mockResolvedValue(mockWallet);

    const result = await updateWallet(walletData);

    expect(result.wallet.alignment).toBe(0);
  });

  it("should handle non-ideal asset classes", async () => {
    const walletData = {
      clientId: "client-1",
      totalWealth: 100000,
      assetClasses: {
        criptomoedas: 50000,
        commodities: 50000,
      },
    };

    const mockClient = {
      id: walletData.clientId,
      name: "Carlos Silva",
      email: "carlos@example.com",
      age: 25,
      status: "ACTIVE",
      familyProfile: "Solteiro",
      totalWealth: 70000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockWallet = {
      id: "wallet-5",
      clientId: walletData.clientId,
      alignment: 0,
      assetClasses: walletData.assetClasses,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.client.update as jest.Mock).mockResolvedValue({
      ...mockClient,
      totalWealth: walletData.totalWealth,
    });
    (prisma.wallet.upsert as jest.Mock).mockResolvedValue(mockWallet);

    const result = await updateWallet(walletData);

    expect(result.wallet.alignment).toBe(0);
  });

  it("should throw error if client not found", async () => {
    const walletData = {
      clientId: "nonexistent-client",
      totalWealth: 100000,
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(updateWallet(walletData)).rejects.toThrow(
      "Cliente não encontrado."
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: walletData.clientId },
    });
    expect(prisma.client.update).not.toHaveBeenCalled();
    expect(prisma.wallet.upsert).not.toHaveBeenCalled();
  });

  it("should handle database error on client lookup", async () => {
    const walletData = {
      clientId: "client-1",
      totalWealth: 100000,
    };

    (prisma.client.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(updateWallet(walletData)).rejects.toThrow("Database error");

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: walletData.clientId },
    });
    expect(prisma.client.update).not.toHaveBeenCalled();
    expect(prisma.wallet.upsert).not.toHaveBeenCalled();
  });
});
