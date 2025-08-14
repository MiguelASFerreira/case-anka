import { deleteInsurance } from "./delete-insurance";

jest.mock("../lib/prisma", () => ({
  prisma: {
    insurance: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("deleteInsurance", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should delete insurance successfully", async () => {
    const insuranceId = "insurance-1";
    const existingInsurance = {
      id: insuranceId,
      clientId: "client-1",
      type: "Vida",
      value: 200000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(
      existingInsurance
    );
    (prisma.insurance.delete as jest.Mock).mockResolvedValue(existingInsurance);

    const result = await deleteInsurance({ id: insuranceId });

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.delete).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(result).toEqual({ success: true });
  });

  it("should throw error if insurance not found", async () => {
    const insuranceId = "nonexistent-insurance";

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(deleteInsurance({ id: insuranceId })).rejects.toThrow(
      "Seguro não encontrado."
    );

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.delete).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const insuranceId = "insurance-1";

    (prisma.insurance.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(deleteInsurance({ id: insuranceId })).rejects.toThrow(
      "Database error"
    );

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.delete).not.toHaveBeenCalled();
  });

  it("should handle database error on delete", async () => {
    const insuranceId = "insurance-1";
    const existingInsurance = {
      id: insuranceId,
      clientId: "client-1",
      type: "Vida",
      value: 200000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(
      existingInsurance
    );
    (prisma.insurance.delete as jest.Mock).mockRejectedValue(
      new Error("Delete error")
    );

    await expect(deleteInsurance({ id: insuranceId })).rejects.toThrow(
      "Delete error"
    );

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.delete).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
  });
});
