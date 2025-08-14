import { createEvent } from "./create-event";

jest.mock("../lib/prisma", () => ({
  prisma: {
    event: {
      create: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("createEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create event with endDate successfully", async () => {
    const eventData = {
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY" as const,
      startDate: "2024-01-01T00:00:00.000Z",
      endDate: "2040-01-01T00:00:00.000Z",
    };

    const mockEvent = {
      id: "event-1",
      type: eventData.type,
      value: eventData.value,
      frequency: eventData.frequency,
      startDate: new Date(eventData.startDate),
      endDate: new Date(eventData.endDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);

    const result = await createEvent(eventData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: eventData.type,
        value: eventData.value,
        frequency: eventData.frequency,
        startDate: new Date(eventData.startDate),
        endDate: new Date(eventData.endDate),
      },
    });
    expect(result).toEqual({ event: mockEvent });
  });

  it("should create event without endDate successfully", async () => {
    const eventData = {
      type: "Contribuição única",
      value: 10000,
      frequency: "UNIQUE" as const,
      startDate: "2024-01-01T00:00:00.000Z",
    };

    const mockEvent = {
      id: "event-2",
      type: eventData.type,
      value: eventData.value,
      frequency: eventData.frequency,
      startDate: new Date(eventData.startDate),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);

    const result = await createEvent(eventData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: eventData.type,
        value: eventData.value,
        frequency: eventData.frequency,
        startDate: new Date(eventData.startDate),
        endDate: null,
      },
    });
    expect(result).toEqual({ event: mockEvent });
  });

  it("should create annual event successfully", async () => {
    const eventData = {
      type: "Retirada anual",
      value: 5000,
      frequency: "ANNUAL" as const,
      startDate: "2025-01-01T00:00:00.000Z",
      endDate: "2035-01-01T00:00:00.000Z",
    };

    const mockEvent = {
      id: "event-3",
      type: eventData.type,
      value: eventData.value,
      frequency: eventData.frequency,
      startDate: new Date(eventData.startDate),
      endDate: new Date(eventData.endDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);

    const result = await createEvent(eventData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: eventData.type,
        value: eventData.value,
        frequency: eventData.frequency,
        startDate: new Date(eventData.startDate),
        endDate: new Date(eventData.endDate),
      },
    });
    expect(result).toEqual({ event: mockEvent });
  });

  it("should handle database error", async () => {
    const eventData = {
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY" as const,
      startDate: "2024-01-01T00:00:00.000Z",
    };

    (prisma.event.create as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(createEvent(eventData)).rejects.toThrow("Database error");

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: eventData.type,
        value: eventData.value,
        frequency: eventData.frequency,
        startDate: new Date(eventData.startDate),
        endDate: null,
      },
    });
  });

  it("should handle invalid date format in startDate", async () => {
    const eventData = {
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY" as const,
      startDate: "invalid-date",
    };

    const mockEvent = {
      id: "event-4",
      type: eventData.type,
      value: eventData.value,
      frequency: eventData.frequency,
      startDate: new Date(eventData.startDate),
      endDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);

    const result = await createEvent(eventData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: eventData.type,
        value: eventData.value,
        frequency: eventData.frequency,
        startDate: expect.any(Date),
        endDate: null,
      },
    });
    expect(result).toEqual({ event: mockEvent });
  });

  it("should handle invalid date format in endDate", async () => {
    const eventData = {
      type: "Contribuição",
      value: 1000,
      frequency: "MONTHLY" as const,
      startDate: "2024-01-01T00:00:00.000Z",
      endDate: "invalid-date",
    };

    const mockEvent = {
      id: "event-5",
      type: eventData.type,
      value: eventData.value,
      frequency: eventData.frequency,
      startDate: new Date(eventData.startDate),
      endDate: new Date(eventData.endDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.event.create as jest.Mock).mockResolvedValue(mockEvent);

    const result = await createEvent(eventData);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: {
        type: eventData.type,
        value: eventData.value,
        frequency: eventData.frequency,
        startDate: new Date(eventData.startDate),
        endDate: expect.any(Date),
      },
    });
    expect(result).toEqual({ event: mockEvent });
  });
});
