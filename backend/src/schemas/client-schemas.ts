import z from "zod";

export const clientSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  age: z.number(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  familyProfile: z.string(),
  totalWealth: z.number(),
  alignment: z.number(),
  alignmentPercentage: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
  wallet: z
    .object({
      id: z.string(),
      alignment: z.number(),
      assetClasses: z.any().nullable(),
      createdAt: z.date(),
      updatedAt: z.date(),
    })
    .nullable(),
  goals: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      targetValue: z.number(),
      targetDate: z.date(),
      createdAt: z.date(),
      updatedAt: z.date(),
    })
  ),
  insurances: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      value: z.number(),
      createdAt: z.date(),
      updatedAt: z.date(),
    })
  ),
});

export const createClientSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório"),
  email: z.email("Email deve ser válido"),
  age: z.number().int().min(0).max(150, "Idade deve estar entre 0 e 150 anos"),
  familyProfile: z.string().trim().min(1, "Perfil familiar é obrigatório"),
  totalWealth: z
    .number()
    .min(0, "Patrimônio total deve ser positivo")
    .optional()
    .default(0),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional().default("ACTIVE"),
});

export const updateClientSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório").optional(),
  email: z.email("Email deve ser válido").optional(),
  age: z
    .number()
    .int()
    .min(0)
    .max(150, "Idade deve estar entre 0 e 150 anos")
    .optional(),
  familyProfile: z
    .string()
    .trim()
    .min(1, "Perfil familiar é obrigatório")
    .optional(),
  totalWealth: z
    .number()
    .min(0, "Patrimônio total deve ser positivo")
    .optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export const clientsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export const clientParamsSchema = z.object({
  id: z.string().uuid("ID deve ser um UUID válido"),
});

export const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrevious: z.boolean(),
});

export const clientsResponse = z.object({
  clients: z.array(clientSchema),
  pagination: paginationSchema,
});

export const clientResponse = z.object({
  client: clientSchema,
});

export const clientDetailResponse = z.object({
  client: clientSchema.extend({
    simulations: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        projectionData: z.any(),
        assumedRate: z.number(),
        createdAt: z.date(),
        events: z.array(
          z.object({
            event: z.object({
              id: z.string(),
              type: z.string(),
              value: z.number(),
              frequency: z.enum(["UNIQUE", "MONTHLY", "ANNUAL"]),
              startDate: z.date(),
              endDate: z.date().nullable(),
              createdAt: z.date(),
              updatedAt: z.date(),
            }),
          })
        ),
      })
    ),
  }),
});

export const errorResponse = z.object({
  error: z.string(),
});
