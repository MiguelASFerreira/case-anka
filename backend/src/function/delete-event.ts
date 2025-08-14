import { prisma } from "../lib/prisma";

export async function deleteEvent(id: string) {
  const existingEvent = await prisma.event.findUnique({
    where: { id },
    include: {
      simulations: true,
    },
  });

  if (!existingEvent) {
    throw new Error("Evento não encontrado.");
  }

  if (existingEvent.simulations.length > 0) {
    throw new Error(
      "Não é possível excluir este evento pois ele está sendo usado em simulações."
    );
  }

  await prisma.event.delete({
    where: { id },
  });

  return { success: true };
}
