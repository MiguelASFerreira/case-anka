import { getSimulationById } from "./get-simulation-by-id";

jest.mock("../lib/prisma", () => ({
  prisma: {
    simulation: {
      findUnique: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getSimulationById", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return simulation with events successfully", async () => {
    const simulationId = "simulation-1";
    const mockSimulation = {
      id: simulationId,
      clientId: "client-1",
      name: "Simulação de Aposentadoria",
      projectionData: {
        finalWealth: 1000000,
        totalContributions: 500000,
        totalWithdrawals: 0,
        monthlyProjections: [],
      },
      assumedRate: 0.08,
      createdAt: new Date(),
      events: [
        {
          simulationId: simulationId,
          eventId: "event-1",
          event: {
            id: "event-1",
            type: "Contribuição",
            value: 1000,
            frequency: "MONTHLY",
            startDate: new Date("2024-01-01"),
            endDate: new Date("2040-01-01"),
          },
        },
        {
          simulationId: simulationId,
          eventId: "event-2",
          event: {
            id: "event-2",
            type: "Contribuição única",
            value: 10000,
            frequency: "UNIQUE",
            startDate: new Date("2024-01-01"),
            endDate: null,
          },
        },
      ],
    };

    (prisma.simulation.findUnique as jest.Mock).mockResolvedValue(
      mockSimulation
    );

    const result = await getSimulationById(simulationId);

    expect(prisma.simulation.findUnique).toHaveBeenCalledWith({
      where: { id: simulationId },
      include: {
        events: {
          include: {
            event: true,
          },
        },
      },
    });

    expect(result).toEqual({
      simulation: {
        id: mockSimulation.id,
        clientId: mockSimulation.clientId,
        name: mockSimulation.name,
        projectionData: mockSimulation.projectionData,
        assumedRate: mockSimulation.assumedRate,
        createdAt: mockSimulation.createdAt,
        events: [
          {
            type: "Contribuição",
            value: 1000,
            frequency: "MONTHLY",
            startDate: new Date("2024-01-01"),
            endDate: new Date("2040-01-01"),
          },
          {
            type: "Contribuição única",
            value: 10000,
            frequency: "UNIQUE",
            startDate: new Date("2024-01-01"),
            endDate: null,
          },
        ],
      },
    });
  });

  it("should return simulation without events", async () => {
    const simulationId = "simulation-2";
    const mockSimulation = {
      id: simulationId,
      clientId: "client-1",
      name: "Simulação Simples",
      projectionData: {
        finalWealth: 500000,
        totalContributions: 250000,
        totalWithdrawals: 0,
        monthlyProjections: [],
      },
      assumedRate: 0.06,
      createdAt: new Date(),
      events: [],
    };

    (prisma.simulation.findUnique as jest.Mock).mockResolvedValue(
      mockSimulation
    );

    const result = await getSimulationById(simulationId);

    expect(result).toEqual({
      simulation: {
        id: mockSimulation.id,
        clientId: mockSimulation.clientId,
        name: mockSimulation.name,
        projectionData: mockSimulation.projectionData,
        assumedRate: mockSimulation.assumedRate,
        createdAt: mockSimulation.createdAt,
        events: [],
      },
    });
  });

  it("should throw error if simulation not found", async () => {
    const simulationId = "nonexistent-simulation";

    (prisma.simulation.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(getSimulationById(simulationId)).rejects.toThrow(
      "Simulação não encontrada."
    );

    expect(prisma.simulation.findUnique).toHaveBeenCalledWith({
      where: { id: simulationId },
      include: {
        events: {
          include: {
            event: true,
          },
        },
      },
    });
  });

  it("should handle database error", async () => {
    const simulationId = "simulation-1";

    (prisma.simulation.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getSimulationById(simulationId)).rejects.toThrow(
      "Database error"
    );

    expect(prisma.simulation.findUnique).toHaveBeenCalledWith({
      where: { id: simulationId },
      include: {
        events: {
          include: {
            event: true,
          },
        },
      },
    });
  });
});
