import { getClientSuggestions } from "./get-client-suggestions";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClientSuggestions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return suggestions for client with low alignment", async () => {
    const clientId = "client-123";
    const mockClient = {
      id: clientId,
      name: "John Doe",
      totalWealth: 500000,
      wallet: {
        alignment: 0.3,
        assetClasses: {
          "renda-fixa": 10,
          acoes: 80,
          "fundos-imobiliarios": 10,
        },
      },
      goals: [],
    };

    prisma.client.findUnique.mockResolvedValue(mockClient);

    const result = await getClientSuggestions(clientId);

    expect(result.alignmentPercentage).toBe(30);
    expect(result.alignmentCategory).toBe("vermelho");
    expect(result.suggestions.length).toBeGreaterThan(0);
  });

  it("should return suggestions for client with good alignment", async () => {
    const clientId = "client-123";
    const mockClient = {
      id: clientId,
      name: "John Doe",
      totalWealth: 1000000,
      wallet: {
        alignment: 0.95,
        assetClasses: {
          "renda-fixa": 35,
          acoes: 40,
          "fundos-imobiliarios": 15,
          internacional: 10,
        },
      },
      goals: [],
    };

    prisma.client.findUnique.mockResolvedValue(mockClient);

    const result = await getClientSuggestions(clientId);

    expect(result.alignmentCategory).toBe("verde");
    expect(result.suggestions.length).toBeGreaterThan(0);
  });

  it("should throw error when client is not found", async () => {
    const clientId = "non-existent-client";

    prisma.client.findUnique.mockResolvedValue(null);

    await expect(getClientSuggestions(clientId)).rejects.toThrow(
      "Cliente não encontrado."
    );
  });
});
