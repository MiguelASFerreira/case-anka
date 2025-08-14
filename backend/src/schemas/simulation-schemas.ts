import z from "zod";

export const eventInputSchema = z.object({
  type: z.string().min(1, "Tipo do evento é obrigatório"),
  value: z.number(),
  frequency: z.enum(["UNIQUE", "MONTHLY", "ANNUAL"]),
  startDate: z.iso.datetime(),
  endDate: z.iso.datetime().optional(),
});

export const initialStateSchema = z.object({
  initialWealth: z.number().min(0, "Patrimônio inicial deve ser positivo"),
  period: z.number().int().min(1, "Período deve ser positivo"),
});

export const projectionRequestSchema = z.object({
  initialState: initialStateSchema,
  events: z.array(eventInputSchema),
  rate: z.number().min(0, "Taxa deve ser positiva"),
});

export const monthlyProjectionSchema = z.object({
  month: z.number(),
  wealth: z.number(),
  contributions: z.number(),
  withdrawals: z.number(),
});

export const projectionResultSchema = z.object({
  finalWealth: z.number(),
  totalContributions: z.number(),
  totalWithdrawals: z.number(),
  monthlyProjections: z.array(monthlyProjectionSchema),
});

export const projectionResponseSchema = z.object({
  projection: projectionResultSchema,
});

export const saveSimulationSchema = z.object({
  clientId: z.uuid("ID do cliente deve ser um UUID válido"),
  name: z.string().min(1, "Nome da simulação é obrigatório"),
  projectionData: projectionResultSchema,
  assumedRate: z.number(),
  events: z.array(eventInputSchema),
});

export const simulationSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  name: z.string(),
  projectionData: z.any(),
  assumedRate: z.number(),
  createdAt: z.date(),
  events: z.array(
    z.object({
      type: z.string(),
      value: z.number(),
      frequency: z.string(),
      startDate: z.date(),
      endDate: z.date().nullable(),
    })
  ),
});

export const simulationResponseSchema = z.object({
  simulation: simulationSchema,
});

export const simulationsResponseSchema = z.object({
  simulations: z.array(simulationSchema),
});

export const simulationParamsSchema = z.object({
  id: z.uuid("ID da simulação deve ser um UUID válido"),
});

export const clientSimulationParamsSchema = z.object({
  clientId: z.uuid("ID do cliente deve ser um UUID válido"),
});

export const errorResponseSchema = z.object({
  error: z.string(),
});
