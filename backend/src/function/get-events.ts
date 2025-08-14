import { prisma } from "../lib/prisma";

export async function getEvents() {
  const events = await prisma.event.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  const total = await prisma.event.count();

  return { events, total };
}
