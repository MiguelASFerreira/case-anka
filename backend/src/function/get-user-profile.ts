import { prisma } from "../lib/prisma";

interface GetUserProfileInput {
  userId: string;
}

export async function getUserProfile({ userId }: GetUserProfileInput) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new Error("Usuário não encontrado");
  }

  return {
    user,
  };
}
