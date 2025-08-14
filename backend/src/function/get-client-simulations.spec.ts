import { getClientSimulations } from "./get-client-simulations";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
    simulation: {
      findMany: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClientSimulations", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return client simulations", async () => {
    const clientId = "client-123";
    const mockClient = {
      id: clientId,
      name: "John Doe",
    };

    const mockSimulations = [
      {
        id: "simulation-1",
        clientId,
        name: "Simulação de Aposentadoria",
        projectionData: { years: 30, initialAmount: 100000 },
        assumedRate: 0.08,
        createdAt: new Date("2024-01-01"),
        events: [],
      },
    ];

    prisma.client.findUnique.mockResolvedValue(mockClient);
    prisma.simulation.findMany.mockResolvedValue(mockSimulations);

    const result = await getClientSimulations(clientId);

    expect(result.simulations).toHaveLength(1);
    expect(result.simulations[0].name).toBe("Simulação de Aposentadoria");
  });

  it("should throw error when client is not found", async () => {
    const clientId = "non-existent-client";

    prisma.client.findUnique.mockResolvedValue(null);

    await expect(getClientSimulations(clientId)).rejects.toThrow(
      "Cliente não encontrado."
    );
  });
});
