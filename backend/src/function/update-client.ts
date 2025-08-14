import { prisma } from "../lib/prisma";
import type { ClientStatus } from "@prisma/client";

interface UpdateClientInput {
  clientId: string;
  name?: string;
  email?: string;
  age?: number;
  familyProfile?: string;
  totalWealth?: number;
  status?: ClientStatus;
}

export async function updateClient({
  clientId,
  name,
  email,
  age,
  familyProfile,
  totalWealth,
  status,
}: UpdateClientInput) {
  const existingClient = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!existingClient) {
    throw new Error("Cliente não encontrado");
  }

  if (email && email !== existingClient.email) {
    const emailExists = await prisma.client.findUnique({
      where: { email },
    });

    if (emailExists) {
      throw new Error(`Cliente com email ${email} já existe.`);
    }
  }

  const updateData: any = {};

  if (name !== undefined) updateData.name = name;
  if (email !== undefined) updateData.email = email;
  if (age !== undefined) updateData.age = age;
  if (familyProfile !== undefined) updateData.familyProfile = familyProfile;
  if (totalWealth !== undefined) updateData.totalWealth = totalWealth;
  if (status !== undefined) updateData.status = status;

  const client = await prisma.client.update({
    where: { id: clientId },
    data: updateData,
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
