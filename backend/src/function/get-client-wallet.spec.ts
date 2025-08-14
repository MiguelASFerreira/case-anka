import { getClientWallet } from "./get-client-wallet";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
    wallet: {
      create: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClientWallet", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return existing wallet with alignment category", async () => {
    const clientId = "client-123";
    const mockClient = {
      id: clientId,
      name: "John Doe",
      wallet: {
        id: "wallet-1",
        clientId,
        alignment: 0.85,
        assetClasses: {
          stocks: 60,
          bonds: 30,
          cash: 10,
        },
      },
    };

    prisma.client.findUnique.mockResolvedValue(mockClient);

    const result = await getClientWallet(clientId);

    expect(result.wallet.alignmentPercentage).toBe(85);
    expect(result.wallet.alignmentCategory).toBe("amarelo-claro");
  });

  it("should create new wallet when client has no wallet", async () => {
    const clientId = "client-123";
    const mockClient = {
      id: clientId,
      name: "John Doe",
      wallet: null,
    };

    const mockNewWallet = {
      id: "wallet-new",
      clientId,
      alignment: 0,
      assetClasses: {},
    };

    prisma.client.findUnique.mockResolvedValue(mockClient);
    prisma.wallet.create.mockResolvedValue(mockNewWallet);

    const result = await getClientWallet(clientId);

    expect(result.wallet.alignmentCategory).toBe("vermelho");
  });

  it("should throw error when client is not found", async () => {
    const clientId = "non-existent-client";

    prisma.client.findUnique.mockResolvedValue(null);

    await expect(getClientWallet(clientId)).rejects.toThrow(
      "Cliente não encontrado."
    );
  });
});
