import { getEventById } from "./get-event-by-id";

jest.mock("../lib/prisma", () => ({
  prisma: {
    event: {
      findUnique: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getEventById", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return event successfully", async () => {
    const eventId = "event-1";
    const mockEvent = {
      id: eventId,
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY",
      startDate: new Date("2024-01-01"),
      endDate: new Date("2040-01-01"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(mockEvent);

    const result = await getEventById(eventId);

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
    expect(result).toEqual({ event: mockEvent });
  });

  it("should throw error if event not found", async () => {
    const eventId = "nonexistent-event";

    (prisma.event.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(getEventById(eventId)).rejects.toThrow(
      "Evento não encontrado."
    );

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
  });

  it("should handle database error", async () => {
    const eventId = "event-1";

    (prisma.event.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getEventById(eventId)).rejects.toThrow("Database error");

    expect(prisma.event.findUnique).toHaveBeenCalledWith({
      where: { id: eventId },
    });
  });
});
