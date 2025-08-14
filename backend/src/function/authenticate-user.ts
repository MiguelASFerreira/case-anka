import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";

interface AuthenticateUserInput {
  email: string;
  password: string;
}

export async function authenticateUser({
  email,
  password,
}: AuthenticateUserInput) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("Credenciais inválidas.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Credenciais inválidas.");
  }

  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
  };
}
