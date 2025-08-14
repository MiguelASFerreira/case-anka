import { getClientInsurances } from "./get-client-insurances";

// Mock Prisma inline
jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getClientInsurances", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return client insurances successfully", async () => {
    const clientId = "client-123";
    const mockClient = {
      id: clientId,
      name: "John Doe",
      insurances: [
        {
          id: "ins-1",
          clientId,
          type: "vida",
          value: 100000,
          premium: 1000,
          coverage: "Total",
          provider: "Seguradora A",
          startDate: new Date("2024-01-01"),
          endDate: new Date("2024-12-31"),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "ins-2",
          clientId,
          type: "saude",
          value: 50000,
          premium: 500,
          coverage: "Parcial",
          provider: "Seguradora B",
          startDate: new Date("2024-01-01"),
          endDate: new Date("2024-12-31"),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    };

    prisma.client.findUnique.mockResolvedValue(mockClient);

    const result = await getClientInsurances({ clientId });

    expect(result.insurances).toHaveLength(2);
    expect(result.insurances[0].type).toBe("vida");
    expect(result.insurances[1].type).toBe("saude");
    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
      include: {
        insurances: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  });

  it("should return empty array when client has no insurances", async () => {
    const clientId = "client-456";
    const mockClient = {
      id: clientId,
      name: "Jane Doe",
      insurances: [],
    };

    prisma.client.findUnique.mockResolvedValue(mockClient);

    const result = await getClientInsurances({ clientId });

    expect(result.insurances).toHaveLength(0);
  });

  it("should throw error when client is not found", async () => {
    const clientId = "non-existent-client";

    prisma.client.findUnique.mockResolvedValue(null);

    await expect(getClientInsurances({ clientId })).rejects.toThrow(
      "Cliente não encontrado"
    );
    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: clientId },
      include: {
        insurances: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  });
});
