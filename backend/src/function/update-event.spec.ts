import { updateEvent } from "./update-event";

jest.mock("../lib/prisma", () => ({
  prisma: {
    event: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("updateEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update event successfully with all fields", async () => {
    const eventId = "event-1";
    const updateData = {
      type: "Contribuição Atualizada",
      value: 1500,
      frequency: "MONTHLY" as const,
      startDate: "2024-02-01T00:00:00.000Z",
      endDate: "2045-02-01T00:00:00.000Z",
    };

    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: new Date("2040-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedEvent = {
      ...existingEvent,
      type: updateData.type,
      value: updateData.value,
      frequency: updateData.frequency,
      startDate: new Date(updateData.startDate),
      endDate: new Date(updateData.endDate),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.update as jest.Mock).mockResolvedValue(updatedEvent);

    const result = await updateEvent(eventId, updateData);

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: eventId },
      data: {
        type: updateData.type,
        value: updateData.value,
        frequency: updateData.frequency,
        startDate: new Date(updateData.startDate),
        endDate: new Date(updateData.endDate),
      },
    });
    expect(result).toEqual({ event: updatedEvent });
  });

  it("should update only specific fields", async () => {
    const eventId = "event-1";
    const updateData = {
      type: "Novo Tipo",
      value: 2000,
    };

    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedEvent = {
      ...existingEvent,
      type: updateData.type,
      value: updateData.value,
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.update as jest.Mock).mockResolvedValue(updatedEvent);

    const result = await updateEvent(eventId, updateData);

    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: eventId },
      data: {
        type: updateData.type,
        value: updateData.value,
      },
    });
    expect(result).toEqual({ event: updatedEvent });
  });

  it("should handle endDate set to null", async () => {
    const eventId = "event-1";
    const updateData = {
      endDate: "",
    };

    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: new Date("2040-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedEvent = {
      ...existingEvent,
      endDate: null,
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.update as jest.Mock).mockResolvedValue(updatedEvent);

    const result = await updateEvent(eventId, updateData);

    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: eventId },
      data: {
        endDate: null,
      },
    });
    expect(result).toEqual({ event: updatedEvent });
  });

  it("should update frequency to UNIQUE", async () => {
    const eventId = "event-1";
    const updateData = {
      frequency: "UNIQUE" as const,
    };

    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedEvent = {
      ...existingEvent,
      frequency: updateData.frequency,
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.update as jest.Mock).mockResolvedValue(updatedEvent);

    const result = await updateEvent(eventId, updateData);

    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: eventId },
      data: {
        frequency: updateData.frequency,
      },
    });
    expect(result).toEqual({ event: updatedEvent });
  });

  it("should throw error if event not found", async () => {
    const eventId = "nonexistent-event";
    const updateData = {
      type: "Novo Tipo",
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(updateEvent(eventId, updateData)).rejects.toThrow(
      "Evento não encontrado."
    );

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
    expect(prisma.event.update).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const eventId = "event-1";
    const updateData = {
      type: "Novo Tipo",
    };

    (prisma.event.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(updateEvent(eventId, updateData)).rejects.toThrow(
      "Database error"
    );

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
    expect(prisma.event.update).not.toHaveBeenCalled();
  });

  it("should handle database error on update", async () => {
    const eventId = "event-1";
    const updateData = {
      type: "Novo Tipo",
    };

    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.update as jest.Mock).mockRejectedValue(
      new Error("Update error")
    );

    await expect(updateEvent(eventId, updateData)).rejects.toThrow(
      "Update error"
    );

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: eventId },
      data: {
        type: updateData.type,
      },
    });
  });

  it("should handle invalid date format", async () => {
    const eventId = "event-1";
    const updateData = {
      startDate: "invalid-date",
    };

    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedEvent = {
      ...existingEvent,
      startDate: new Date(updateData.startDate),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.update as jest.Mock).mockResolvedValue(updatedEvent);

    const result = await updateEvent(eventId, updateData);

    expect(prisma.event.update).toHaveBeenCalledWith({
      where: { id: eventId },
      data: {
        startDate: expect.any(Date),
      },
    });
    expect(result).toEqual({ event: updatedEvent });
  });
});
