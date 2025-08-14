import { prisma } from "../lib/prisma";

export async function getSimulationById(id: string) {
  const simulation = await prisma.simulation.findUnique({
    where: { id },
    include: {
      events: {
        include: {
          event: true,
        },
      },
    },
  });

  if (!simulation) {
    throw new Error("Simulação não encontrada.");
  }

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
