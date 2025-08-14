import z from "zod";

export const insuranceSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  type: z.string(),
  value: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createInsuranceSchema = z.object({
  type: z.enum(["vida", "invalidez"]),
  value: z.number().min(0.01, "Valor deve ser maior que zero"),
});

export const updateInsuranceSchema = z.object({
  type: z.enum(["vida", "invalidez"]).optional(),
  value: z.number().min(0.01, "Valor deve ser maior que zero").optional(),
});

export const insuranceDistributionSchema = z.object({
  type: z.string(),
  value: z.number(),
  percentage: z.number(),
});

export const clientInsurancesResponseSchema = z.object({
  insurances: z.array(insuranceSchema),
  distribution: z.array(insuranceDistributionSchema),
  totalValue: z.number(),
});

export const insuranceResponseSchema = z.object({
  insurance: insuranceSchema,
});

export const errorResponse = z.object({
  error: z.string(),
});

export const clientParamsSchema = z.object({
  clientId: z.string(),
});

export const insuranceParamsSchema = z.object({
  id: z.string(),
});
