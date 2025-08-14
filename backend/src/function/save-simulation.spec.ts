import { saveSimulation } from "./save-simulation";

jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      findUnique: jest.fn(),
    },
    event: {
      create: jest.fn(),
    },
    simulation: {
      create: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("saveSimulation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should save simulation successfully", async () => {
    const simulationData = {
      clientId: "client-1",
      name: "Simulação de Aposentadoria",
      projectionData: {
        finalWealth: 1000000,
        totalContributions: 500000,
        totalWithdrawals: 0,
        monthlyProjections: [
          {
            month: 1,
            wealth: 10000,
            contributions: 1000,
            withdrawals: 0,
          },
        ],
      },
      assumedRate: 0.08,
      events: [
        {
          type: "Contribuição",
          value: 1000,
          frequency: "MONTHLY" as const,
          startDate: "2024-01-01T00:00:00.000Z",
          endDate: "2040-01-01T00:00:00.000Z",
        },
      ],
    };

    const mockClient = {
      id: simulationData.clientId,
      name: "João Silva",
      email: "joao@example.com",
      age: 35,
      status: "ACTIVE",
      familyProfile: "Casal com filhos",
      totalWealth: 100000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockEvent = {
      id: "event-1",
      type: simulationData.events[0].type,
      value: simulationData.events[0].value,
      frequency: simulationData.events[0].frequency,
      startDate: new Date(simulationData.events[0].startDate),
      endDate: new Date(simulationData.events[0].endDate!),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockSimulation = {
      id: "simulation-1",
      clientId: simulationData.clientId,
      name: simulationData.name,
      projectionData: simulationData.projectionData,
      assumedRate: simulationData.assumedRate,
      createdAt: new Date(),
      events: [
        {
          simulationId: "simulation-1",
          eventId: "event-1",
          event: mockEvent,
        },
      ],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);
    (prisma.simulation.create as jest.Mock).mockResolvedValue(mockSimulation);

    const result = await saveSimulation(simulationData);

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: simulationData.clientId },
    });

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: simulationData.events[0].type,
        value: simulationData.events[0].value,
        frequency: simulationData.events[0].frequency,
        startDate: new Date(simulationData.events[0].startDate),
        endDate: new Date(simulationData.events[0].endDate!),
      },
    });

    expect(prisma.simulation.create).toHaveBeenCalledWith({
      data: {
        clientId: simulationData.clientId,
        name: simulationData.name,
        projectionData: simulationData.projectionData,
        assumedRate: simulationData.assumedRate,
        events: {
          create: [
            {
              eventId: mockEvent.id,
            },
          ],
        },
      },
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
            type: mockEvent.type,
            value: mockEvent.value,
            frequency: mockEvent.frequency,
            startDate: mockEvent.startDate,
            endDate: mockEvent.endDate,
          },
        ],
      },
    });
  });

  it("should save simulation with events without endDate", async () => {
    const simulationData = {
      clientId: "client-1",
      name: "Simulação Simples",
      projectionData: {
        finalWealth: 500000,
        totalContributions: 250000,
        totalWithdrawals: 0,
        monthlyProjections: [],
      },
      assumedRate: 0.06,
      events: [
        {
          type: "Contribuição única",
          value: 10000,
          frequency: "UNIQUE" as const,
          startDate: "2024-01-01T00:00:00.000Z",
        },
      ],
    };

    const mockClient = {
      id: simulationData.clientId,
      name: "Maria Santos",
      email: "maria@example.com",
      age: 28,
      status: "ACTIVE",
      familyProfile: "Solteira",
      totalWealth: 50000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockEvent = {
      id: "event-2",
      type: simulationData.events[0].type,
      value: simulationData.events[0].value,
      frequency: simulationData.events[0].frequency,
      startDate: new Date(simulationData.events[0].startDate),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockSimulation = {
      id: "simulation-2",
      clientId: simulationData.clientId,
      name: simulationData.name,
      projectionData: simulationData.projectionData,
      assumedRate: simulationData.assumedRate,
      createdAt: new Date(),
      events: [
        {
          simulationId: "simulation-2",
          eventId: "event-2",
          event: mockEvent,
        },
      ],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);
    (prisma.simulation.create as jest.Mock).mockResolvedValue(mockSimulation);

    const result = await saveSimulation(simulationData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: simulationData.events[0].type,
        value: simulationData.events[0].value,
        frequency: simulationData.events[0].frequency,
        startDate: new Date(simulationData.events[0].startDate),
        endDate: null,
      },
    });

    expect(result.simulation.events[0].endDate).toBeNull();
  });

  it("should throw error if client not found", async () => {
    const simulationData = {
      clientId: "nonexistent-client",
      name: "Simulação",
      projectionData: {
        finalWealth: 100000,
        totalContributions: 50000,
        totalWithdrawals: 0,
        monthlyProjections: [],
      },
      assumedRate: 0.05,
      events: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(saveSimulation(simulationData)).rejects.toThrow(
      "Cliente não encontrado."
    );

    expect(prisma.client.findUnique).toHaveBeenCalledWith({
      where: { id: simulationData.clientId },
    });
    expect(prisma.event.create).not.toHaveBeenCalled();
    expect(prisma.simulation.create).not.toHaveBeenCalled();
  });

  it("should handle empty events array", async () => {
    const simulationData = {
      clientId: "client-1",
      name: "Simulação sem eventos",
      projectionData: {
        finalWealth: 100000,
        totalContributions: 0,
        totalWithdrawals: 0,
        monthlyProjections: [],
      },
      assumedRate: 0.05,
      events: [],
    };

    const mockClient = {
      id: simulationData.clientId,
      name: "Pedro Costa",
      email: "pedro@example.com",
      age: 42,
      status: "ACTIVE",
      familyProfile: "Casado",
      totalWealth: 75000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockSimulation = {
      id: "simulation-3",
      clientId: simulationData.clientId,
      name: simulationData.name,
      projectionData: simulationData.projectionData,
      assumedRate: simulationData.assumedRate,
      createdAt: new Date(),
      events: [],
    };

    (prisma.client.findUnique as jest.Mock).mockResolvedValue(mockClient);
    (prisma.simulation.create as jest.Mock).mockResolvedValue(mockSimulation);

    const result = await saveSimulation(simulationData);

    expect(prisma.event.create).not.toHaveBeenCalled();
    expect(prisma.simulation.create).toHaveBeenCalledWith({
      data: {
        clientId: simulationData.clientId,
        name: simulationData.name,
        projectionData: simulationData.projectionData,
        assumedRate: simulationData.assumedRate,
        events: {
          create: [],
        },
      },
      include: {
        events: {
          include: {
            event: true,
          },
        },
      },
    });

    expect(result.simulation.events).toEqual([]);
  });

  it("should handle database error on event creation", async () => {
    const simulationData = {
      clientId: "client-1",
      name: "Simulação",
      projectionData: {
        finalWealth: 100000,
        totalContributions: 50000,
        totalWithdrawals: 0,
        monthlyProjections: [],
      },
      assumedRate: 0.05,
      events: [
        {
          type: "Contribuição",
          value: 1000,
          frequency: "MONTHLY" as const,
          startDate: "2024-01-01T00:00:00.000Z",
        },
      ],
    };

    const mockClient = {
      id: simulationData.clientId,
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
    (prisma.event.create as jest.Mock).mockRejectedValue(
      new Error("Event creation error")
    );

    await expect(saveSimulation(simulationData)).rejects.toThrow(
      "Event creation error"
    );

    expect(prisma.client.findUnique).toHaveBeenCalled();
    expect(prisma.event.create).toHaveBeenCalled();
    expect(prisma.simulation.create).not.toHaveBeenCalled();
  });
});
