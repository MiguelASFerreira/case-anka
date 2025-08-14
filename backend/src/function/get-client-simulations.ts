import { prisma } from "../lib/prisma";

export async function getClientSimulations(clientId: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const simulations = await prisma.simulation.findMany({
    where: { clientId },
    include: {
      events: {
        include: {
          event: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    simulations: simulations.map((simulation) => ({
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
    })),
  };
}
