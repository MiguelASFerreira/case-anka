import { prisma } from "../lib/prisma";
import type { EventFrequency } from "@prisma/client";

interface CreateEventInput {
  type: string;
  value: number;
  frequency: EventFrequency;
  startDate: string;
  endDate?: string;
}

export async function createEvent({
  type,
  value,
  frequency,
  startDate,
  endDate,
}: CreateEventInput) {
  const event = await prisma.event.create({
    data: {
      type,
      value,
      frequency,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
    },
  });

  return { event };
}
