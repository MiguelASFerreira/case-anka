import { deleteEvent } from "./delete-event";

jest.mock("../lib/prisma", () => ({
  prisma: {
    event: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("deleteEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should delete event successfully when not used in simulations", async () => {
    const eventId = "event-1";
    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date(),
      endDate: null,
      simulations: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.delete as jest.Mock).mockResolvedValue(existingEvent);

    const result = await deleteEvent(eventId);

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
      include: {
        simulations: true,
      },
    });
    expect(prisma.event.delete).toHaveBeenCalledWith({
      where: { id: eventId },
    });
    expect(result).toEqual({ success: true });
  });

  it("should throw error if event not found", async () => {
    const eventId = "nonexistent-event";

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(deleteEvent(eventId)).rejects.toThrow(
      "Evento não encontrado."
    );

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
      include: {
        simulations: true,
      },
    });
    expect(prisma.event.delete).not.toHaveBeenCalled();
  });

  it("should throw error if event is used in simulations", async () => {
    const eventId = "event-1";
    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date(),
      endDate: null,
      simulations: [
        {
          simulationId: "simulation-1",
          eventId: eventId,
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);

    await expect(deleteEvent(eventId)).rejects.toThrow(
      "Não é possível excluir este evento pois ele está sendo usado em simulações."
    );

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
      include: {
        simulations: true,
      },
    });
    expect(prisma.event.delete).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const eventId = "event-1";

    (prisma.event.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(deleteEvent(eventId)).rejects.toThrow("Database error");

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
      include: {
        simulations: true,
      },
    });
    expect(prisma.event.delete).not.toHaveBeenCalled();
  });

  it("should handle database error on delete", async () => {
    const eventId = "event-1";
    const existingEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date(),
      endDate: null,
      simulations: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(existingEvent);
    (prisma.event.delete as jest.Mock).mockRejectedValue(
      new Error("Delete error")
    );

    await expect(deleteEvent(eventId)).rejects.toThrow("Delete error");

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
      include: {
        simulations: true,
      },
    });
    expect(prisma.event.delete).toHaveBeenCalledWith({
      where: { id: eventId },
    });
  });
});
