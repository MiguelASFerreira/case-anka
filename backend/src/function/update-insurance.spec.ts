import { updateInsurance } from "./update-insurance";

jest.mock("../lib/prisma", () => ({
  prisma: {
    insurance: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const { prisma } = require("../lib/prisma");

describe("updateInsurance", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update insurance successfully", async () => {
    const insuranceId = "insurance-1";
    const updateData = {
      id: insuranceId,
      type: "Vida Premium",
      value: 250000,
    };

    const existingInsurance = {
      id: insuranceId,
      clientId: "client-1",
      type: "Vida",
      value: 200000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedInsurance = {
      ...existingInsurance,
      type: updateData.type,
      value: updateData.value,
      updatedAt: new Date(),
    };

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(
      existingInsurance
    );
    (prisma.insurance.update as jest.Mock).mockResolvedValue(updatedInsurance);

    const result = await updateInsurance(updateData);

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.update).toHaveBeenCalledWith({
      where: { id: insuranceId },
      data: {
        type: updateData.type,
        value: updateData.value,
      },
    });
    expect(result).toEqual({ insurance: updatedInsurance });
  });

  it("should update only type when value is not provided", async () => {
    const insuranceId = "insurance-1";
    const updateData = {
      id: insuranceId,
      type: "Vida Premium",
    };

    const existingInsurance = {
      id: insuranceId,
      clientId: "client-1",
      type: "Vida",
      value: 200000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedInsurance = {
      ...existingInsurance,
      type: updateData.type,
      updatedAt: new Date(),
    };

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(
      existingInsurance
    );
    (prisma.insurance.update as jest.Mock).mockResolvedValue(updatedInsurance);

    const result = await updateInsurance(updateData);

    expect(prisma.insurance.update).toHaveBeenCalledWith({
      where: { id: insuranceId },
      data: {
        type: updateData.type,
      },
    });
    expect(result).toEqual({ insurance: updatedInsurance });
  });

  it("should update only value when type is not provided", async () => {
    const insuranceId = "insurance-1";
    const updateData = {
      id: insuranceId,
      value: 300000,
    };

    const existingInsurance = {
      id: insuranceId,
      clientId: "client-1",
      type: "Vida",
      value: 200000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedInsurance = {
      ...existingInsurance,
      value: updateData.value,
      updatedAt: new Date(),
    };

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(
      existingInsurance
    );
    (prisma.insurance.update as jest.Mock).mockResolvedValue(updatedInsurance);

    const result = await updateInsurance(updateData);

    expect(prisma.insurance.update).toHaveBeenCalledWith({
      where: { id: insuranceId },
      data: {
        value: updateData.value,
      },
    });
    expect(result).toEqual({ insurance: updatedInsurance });
  });

  it("should throw error if insurance not found", async () => {
    const insuranceId = "nonexistent-insurance";
    const updateData = {
      id: insuranceId,
      type: "Vida",
    };

    (prisma.insurance.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(updateInsurance(updateData)).rejects.toThrow(
      "Seguro não encontrado."
    );

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.update).not.toHaveBeenCalled();
  });

  it("should handle database error on findUnique", async () => {
    const insuranceId = "insurance-1";
    const updateData = {
      id: insuranceId,
      type: "Vida",
    };

    (prisma.insurance.findUnique as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(updateInsurance(updateData)).rejects.toThrow("Database error");

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.update).not.toHaveBeenCalled();
  });

  it("should handle database error on update", async () => {
    const insuranceId = "insurance-1";
    const updateData = {
      id: insuranceId,
      type: "Vida Premium",
    };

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
    (prisma.insurance.update as jest.Mock).mockRejectedValue(
      new Error("Update error")
    );

    await expect(updateInsurance(updateData)).rejects.toThrow("Update error");

    expect(prisma.insurance.findUnique).toHaveBeenCalledWith({
      where: { id: insuranceId },
    });
    expect(prisma.insurance.update).toHaveBeenCalledWith({
      where: { id: insuranceId },
      data: {
        type: updateData.type,
      },
    });
  });
});
