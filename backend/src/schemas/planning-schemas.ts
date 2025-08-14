import z from "zod";

export const goalSchema = z.object({
  id: z.string(),
  name: z.string(),
  targetValue: z.number(),
  targetDate: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createGoalSchema = z.object({
  name: z.string().trim().min(1, "Nome da meta é obrigatório"),
  targetValue: z.number().min(0, "Valor da meta deve ser positivo"),
  targetDate: z.iso.datetime("Data alvo deve ser uma data válida"),
});

export const updateGoalSchema = z.object({
  name: z.string().trim().min(1, "Nome da meta é obrigatório").optional(),
  targetValue: z.number().min(0, "Valor da meta deve ser positivo").optional(),
  targetDate: z.iso.datetime("Data alvo deve ser uma data válida").optional(),
});

export const goalParamsSchema = z.object({
  goalId: z.uuid("ID da meta deve ser um UUID válido"),
});

export const clientGoalParamsSchema = z.object({
  clientId: z.uuid("ID do cliente deve ser um UUID válido"),
});

export const goalResponse = z.object({
  goal: goalSchema,
});

export const goalsResponse = z.object({
  goals: z.array(goalSchema),
});

export const walletSchema = z.object({
  id: z.string(),
  alignment: z.number(),
  assetClasses: z.any().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const updateWalletSchema = z.object({
  totalWealth: z.number().min(0, "Patrimônio total deve ser positivo"),
  assetClasses: z.record(z.string(), z.number()).optional(),
});

export const walletResponse = z.object({
  wallet: walletSchema.extend({
    alignmentPercentage: z.number(),
    alignmentCategory: z.enum([
      "verde",
      "amarelo-claro",
      "amarelo-escuro",
      "vermelho",
    ]),
  }),
});

export const suggestionSchema = z.object({
  type: z.string(),
  description: z.string(),
  priority: z.enum(["alta", "media", "baixa"]),
  category: z.string(),
});

export const suggestionsResponse = z.object({
  clientId: z.string(),
  alignmentPercentage: z.number(),
  alignmentCategory: z.enum([
    "verde",
    "amarelo-claro",
    "amarelo-escuro",
    "vermelho",
  ]),
  suggestions: z.array(suggestionSchema),
});

export const errorResponse = z.object({
  error: z.string(),
});
