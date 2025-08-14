import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import type { UserRole } from "@prisma/client";

interface CreateUserInput {
  name: string
  email: string;
  password: string;
  role: UserRole;
}

export async function createUser({
  name,
  email,
  password,
  role = 'ADVISOR',
}: CreateUserInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    throw new Error(`User with email ${email} already exists.`)
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: passwordHash,
      role,
    },
  });

  return {
    user: user
  }
}