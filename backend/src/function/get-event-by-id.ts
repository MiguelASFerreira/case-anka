import { prisma } from "../lib/prisma";

export async function getEventById(id: string) {
  const event = await prisma.event.findUnique({
    where: { id },
  });

  if (!event) {
    throw new Error("Evento não encontrado.");
  }

  return { event };
}
