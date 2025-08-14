import { getEvents } from "./get-events";

jest.mock("../lib/prisma", () => ({
  prisma: {
    event: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("getEvents", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return events and total count", async () => {
    const mockEvents = [
      {
        id: "event-1",
        type: "Contribuição",
        value: 1000,
        frequency: "MONTHLY",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2040-01-01"),
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
      {
        id: "event-2",
        type: "Contribuição única",
        value: 10000,
        frequency: "UNIQUE",
        startDate: new Date("2024-01-01"),
        endDate: null,
        createdAt: new Date("2024-01-10"),
        updatedAt: new Date("2024-01-10"),
      },
    ];

    const totalCount = 2;

    (prisma.event.findMany as jest.Mock).mockResolvedValue(mockEvents);
    (prisma.event.count as jest.Mock).mockResolvedValue(totalCount);

    const result = await getEvents();

    expect(prisma.event.findMany).toHaveBeenCalledWith({
      orderBy: {
        createdAt: "desc",
      },
    });
    expect(prisma.event.count).toHaveBeenCalledWith();
    expect(result).toEqual({
      events: mockEvents,
      total: totalCount,
    });
  });

  it("should return empty array when no events exist", async () => {
    (prisma.event.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.event.count as jest.Mock).mockResolvedValue(0);

    const result = await getEvents();

    expect(prisma.event.findMany).toHaveBeenCalledWith({
      orderBy: {
        createdAt: "desc",
      },
    });
    expect(prisma.event.count).toHaveBeenCalledWith();
    expect(result).toEqual({
      events: [],
      total: 0,
    });
  });

  it("should handle database error on findMany", async () => {
    (prisma.event.findMany as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(getEvents()).rejects.toThrow("Database error");

    expect(prisma.event.findMany).toHaveBeenCalledWith({
      orderBy: {
        createdAt: "desc",
      },
    });
  });

  it("should handle database error on count", async () => {
    const mockEvents = [
      {
        id: "event-1",
        type: "Contribuição",
        value: 1000,
        frequency: "MONTHLY",
        startDate: new Date("2024-01-01"),
        endDate: null,
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
    ];

    (prisma.event.findMany as jest.Mock).mockResolvedValue(mockEvents);
    (prisma.event.count as jest.Mock).mockRejectedValue(
      new Error("Count error")
    );

    await expect(getEvents()).rejects.toThrow("Count error");

    expect(prisma.event.findMany).toHaveBeenCalledWith({
      orderBy: {
        createdAt: "desc",
      },
    });
    expect(prisma.event.count).toHaveBeenCalledWith();
  });
});
