import z from "zod";

export const eventFrequencyEnum = z.enum(["UNIQUE", "MONTHLY", "ANNUAL"]);

export const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  value: z.number(),
  frequency: eventFrequencyEnum,
  startDate: z.date(),
  endDate: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createEventSchema = z.object({
  type: z.string().trim().min(1, "Tipo é obrigatório"),
  value: z.number({
    message: "Valor deve ser um número",
  }),
  frequency: eventFrequencyEnum,
  startDate: z.string().datetime("Data de início deve ser uma data válida"),
  endDate: z
    .string()
    .datetime("Data de fim deve ser uma data válida")
    .optional(),
});

export const updateEventSchema = z.object({
  type: z.string().trim().min(1, "Tipo é obrigatório").optional(),
  value: z
    .number({
      message: "Valor deve ser um número",
    })
    .optional(),
  frequency: eventFrequencyEnum.optional(),
  startDate: z
    .string()
    .datetime("Data de início deve ser uma data válida")
    .optional(),
  endDate: z
    .string()
    .datetime("Data de fim deve ser uma data válida")
    .optional(),
});

export const eventParamsSchema = z.object({
  id: z.string().uuid("ID deve ser um UUID válido"),
});

export const eventResponse = z.object({
  event: eventSchema,
});

export const eventsListResponse = z.object({
  events: z.array(eventSchema),
  total: z.number(),
});

export const errorResponse = z.object({
  error: z.string(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventParams = z.infer<typeof eventParamsSchema>;
