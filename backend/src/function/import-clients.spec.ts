import { ClientImportService } from "./import-clients";

// Mock Prisma inline
jest.mock("../lib/prisma", () => ({
  prisma: {
    client: {
      createMany: jest.fn(),
      findMany: jest.fn(),
    },
  },
}));

describe("ClientImportService", () => {
  let importService: ClientImportService;

  beforeEach(() => {
    importService = new ClientImportService();
    jest.clearAllMocks();
  });

  it("should track progress correctly", () => {
    const importId = "import-123";

    // Test getProgress when no import exists
    const initialProgress = importService.getProgress(importId);
    expect(initialProgress).toBeUndefined();

    // Test clearProgress
    importService.clearProgress(importId);
    const clearedProgress = importService.getProgress(importId);
    expect(clearedProgress).toBeUndefined();
  });

  it("should create import service instance", () => {
    expect(importService).toBeInstanceOf(ClientImportService);
    expect(typeof importService.getProgress).toBe("function");
    expect(typeof importService.clearProgress).toBe("function");
    expect(typeof importService.importClientsFromCSV).toBe("function");
  });
});
