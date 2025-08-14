import { prisma } from "../lib/prisma";
import type { ClientStatus } from "@prisma/client";

interface CreateClientInput {
  name: string;
  email: string;
  age: number;
  familyProfile: string;
  totalWealth?: number;
  status?: ClientStatus;
}

export async function createClient({
  name,
  email,
  age,
  familyProfile,
  totalWealth = 0,
  status = "ACTIVE",
}: CreateClientInput) {
  const existingClient = await prisma.client.findUnique({
    where: { email },
  });

  if (existingClient) {
    throw new Error(`Cliente com email ${email} já existe.`);
  }

  const client = await prisma.client.create({
    data: {
      name,
      email,
      age,
      familyProfile,
      totalWealth,
      status,
    },
    include: {
      wallet: true,
      goals: true,
      insurances: true,
      simulations: true,
    },
  });

  return {
    client,
  };
}
