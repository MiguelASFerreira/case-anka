import { prisma } from "../lib/prisma";

interface DeleteClientInput {
  clientId: string;
}

export async function deleteClient({ clientId }: DeleteClientInput) {
  const existingClient = await prisma.client.findUnique({
    where: { id: clientId },
  });

  if (!existingClient) {
    throw new Error("Cliente não encontrado");
  }

  const client = await prisma.client.update({
    where: { id: clientId },
    data: {
      status: "INACTIVE",
    },
  });

  return {
    client,
  };
}
