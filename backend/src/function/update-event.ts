import { prisma } from "../lib/prisma";
import type { EventFrequency } from "@prisma/client";

interface UpdateEventInput {
  type?: string;
  value?: number;
  frequency?: EventFrequency;
  startDate?: string;
  endDate?: string;
}

export async function updateEvent(id: string, data: UpdateEventInput) {
  const existingEvent = await prisma.event.findUnique({
    where: { id },
  });

  if (!existingEvent) {
    throw new Error("Evento não encontrado.");
  }

  const updateData: any = {};

  if (data.type !== undefined) updateData.type = data.type;
  if (data.value !== undefined) updateData.value = data.value;
  if (data.frequency !== undefined) updateData.frequency = data.frequency;
  if (data.startDate !== undefined)
    updateData.startDate = new Date(data.startDate);
  if (data.endDate !== undefined) {
    updateData.endDate = data.endDate ? new Date(data.endDate) : null;
  }

  const event = await prisma.event.update({
    where: { id },
    data: updateData,
  });

  return { event };
}
