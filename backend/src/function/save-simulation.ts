import { prisma } from "../lib/prisma";

interface EventInput {
  type: string;
  value: number;
  frequency: "UNIQUE" | "MONTHLY" | "ANNUAL";
  startDate: string;
  endDate?: string;
}

interface ProjectionResult {
  finalWealth: number;
  totalContributions: number;
  totalWithdrawals: number;
  monthlyProjections: Array<{
    month: number;
    wealth: number;
    contributions: number;
    withdrawals: number;
  }>;
}

interface SaveSimulationInput {
  clientId: string;
  name: string;
  projectionData: ProjectionResult;
  assumedRate: number;
  events: EventInput[];
}

export async function saveSimulation({
  clientId,
  name,
  projectionData,
  assumedRate,
  events,
}: SaveSimulationInput) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const eventRecords = await Promise.all(
    events.map(async (event) => {
      return await prisma.event.create({
        data: {
          type: event.type,
          value: event.value,
          frequency: event.frequency,
          startDate: new Date(event.startDate),
          endDate: event.endDate ? new Date(event.endDate) : null,
        },
      });
    })
  );

  const simulation = await prisma.simulation.create({
    data: {
      clientId,
      name,
      projectionData: projectionData as any,
      assumedRate,
      events: {
        create: eventRecords.map((eventRecord) => ({
          eventId: eventRecord.id,
        })),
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

  return {
    simulation: {
      id: simulation.id,
      clientId: simulation.clientId,
      name: simulation.name,
      projectionData: simulation.projectionData,
      assumedRate: simulation.assumedRate,
      createdAt: simulation.createdAt,
      events: simulation.events.map((se) => ({
        type: se.event.type,
        value: se.event.value,
        frequency: se.event.frequency,
        startDate: se.event.startDate,
        endDate: se.event.endDate,
      })),
    },
  };
}
