import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const clientsData = [
  {
    name: "João Silva",
    email: "joao.silva@email.com",
    age: 45,
    familyProfile:
      "Família tradicional com dois filhos. Foco em educação e planejamento de aposentadoria.",
    totalWealth: 1500000.0,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.75,
      assetClasses: {
        renda_fixa: 0.4,
        renda_variavel: 0.35,
        fundos_imobiliarios: 0.15,
        internacional: 0.1,
      },
    },
    goals: [
      {
        name: "Aposentadoria",
        targetValue: 3000000.0,
        targetDate: new Date("2040-01-01"),
      },
      {
        name: "Educação dos filhos",
        targetValue: 500000.0,
        targetDate: new Date("2030-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 2000000.0,
      },
      {
        type: "Saúde",
        value: 50000.0,
      },
    ],
  },
  {
    name: "Maria Oliveira",
    email: "maria.oliveira@email.com",
    age: 38,
    familyProfile:
      "Família jovem com um filho. Empreendedora focada em crescimento patrimonial.",
    totalWealth: 850000.5,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.82,
      assetClasses: {
        renda_fixa: 0.3,
        renda_variavel: 0.45,
        fundos_imobiliarios: 0.15,
        internacional: 0.1,
      },
    },
    goals: [
      {
        name: "Expansão do negócio",
        targetValue: 1000000.0,
        targetDate: new Date("2028-06-01"),
      },
      {
        name: "Casa própria",
        targetValue: 800000.0,
        targetDate: new Date("2027-12-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 1500000.0,
      },
    ],
  },
  {
    name: "Carlos Santos",
    email: "carlos.santos@email.com",
    age: 52,
    familyProfile:
      "Casal sem filhos. Executivo sênior focado em preservação e crescimento conservador.",
    totalWealth: 2200000.0,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.68,
      assetClasses: {
        renda_fixa: 0.55,
        renda_variavel: 0.25,
        fundos_imobiliarios: 0.15,
        internacional: 0.05,
      },
    },
    goals: [
      {
        name: "Aposentadoria antecipada",
        targetValue: 5000000.0,
        targetDate: new Date("2035-01-01"),
      },
      {
        name: "Viagem mundial",
        targetValue: 200000.0,
        targetDate: new Date("2026-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 3000000.0,
      },
      {
        type: "Invalidez",
        value: 1000000.0,
      },
    ],
  },
  {
    name: "Ana Costa",
    email: "ana.costa@email.com",
    age: 41,
    familyProfile:
      "Família com três filhos. Médica com foco em estabilidade e educação.",
    totalWealth: 1200000.75,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.71,
      assetClasses: {
        renda_fixa: 0.45,
        renda_variavel: 0.3,
        fundos_imobiliarios: 0.2,
        internacional: 0.05,
      },
    },
    goals: [
      {
        name: "Educação superior dos filhos",
        targetValue: 900000.0,
        targetDate: new Date("2035-01-01"),
      },
      {
        name: "Clínica própria",
        targetValue: 1500000.0,
        targetDate: new Date("2030-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 2500000.0,
      },
      {
        type: "Saúde familiar",
        value: 80000.0,
      },
    ],
  },
  {
    name: "Pedro Lima",
    email: "pedro.lima@email.com",
    age: 49,
    familyProfile:
      "Família extendida com responsabilidades familiares amplas. Empresário conservador.",
    totalWealth: 1800000.25,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.63,
      assetClasses: {
        renda_fixa: 0.5,
        renda_variavel: 0.25,
        fundos_imobiliarios: 0.2,
        internacional: 0.05,
      },
    },
    goals: [
      {
        name: "Apoio familiar",
        targetValue: 1000000.0,
        targetDate: new Date("2030-01-01"),
      },
      {
        name: "Sucessão empresarial",
        targetValue: 3000000.0,
        targetDate: new Date("2040-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 4000000.0,
      },
      {
        type: "Empresarial",
        value: 2000000.0,
      },
    ],
  },
  {
    name: "Luísa Ferreira",
    email: "luisa.ferreira@email.com",
    age: 35,
    familyProfile:
      "Jovem profissional solteira. Advogada com perfil arrojado e foco em crescimento.",
    totalWealth: 650000.0,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.88,
      assetClasses: {
        renda_fixa: 0.2,
        renda_variavel: 0.55,
        fundos_imobiliarios: 0.15,
        internacional: 0.1,
      },
    },
    goals: [
      {
        name: "Independência financeira",
        targetValue: 2000000.0,
        targetDate: new Date("2045-01-01"),
      },
      {
        name: "Apartamento de luxo",
        targetValue: 1200000.0,
        targetDate: new Date("2029-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 1000000.0,
      },
    ],
  },
  {
    name: "Roberto Alves",
    email: "roberto.alves@email.com",
    age: 58,
    familyProfile:
      "Pré-aposentado com filhos adultos. Foco em preservação e renda passiva.",
    totalWealth: 3200000.0,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.59,
      assetClasses: {
        renda_fixa: 0.6,
        renda_variavel: 0.2,
        fundos_imobiliarios: 0.15,
        internacional: 0.05,
      },
    },
    goals: [
      {
        name: "Renda para aposentadoria",
        targetValue: 4000000.0,
        targetDate: new Date("2027-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 2000000.0,
      },
      {
        type: "Saúde premium",
        value: 100000.0,
      },
    ],
  },
  {
    name: "Fernanda Ribeiro",
    email: "fernanda.ribeiro@email.com",
    age: 43,
    familyProfile:
      "Mãe solo com duas filhas. Executiva com foco em segurança e educação.",
    totalWealth: 980000.0,
    status: "ACTIVE" as const,
    wallet: {
      alignment: 0.73,
      assetClasses: {
        renda_fixa: 0.4,
        renda_variavel: 0.35,
        fundos_imobiliarios: 0.2,
        internacional: 0.05,
      },
    },
    goals: [
      {
        name: "Educação das filhas",
        targetValue: 600000.0,
        targetDate: new Date("2032-01-01"),
      },
      {
        name: "Reserva de emergência ampla",
        targetValue: 300000.0,
        targetDate: new Date("2026-01-01"),
      },
    ],
    insurances: [
      {
        type: "Vida",
        value: 2000000.0,
      },
      {
        type: "Invalidez",
        value: 500000.0,
      },
    ],
  },
];

async function seedClients() {
  console.log("🌱 Iniciando seed de clientes...");

  try {
    for (const clientData of clientsData) {
      const { wallet, goals, insurances, ...clientInfo } = clientData;

      console.log(`📝 Criando cliente: ${clientData.name}`);

      const existingClient = await prisma.client.findUnique({
        where: { email: clientData.email },
      });

      if (existingClient) {
        console.log(`⚠️  Cliente ${clientData.name} já existe, pulando...`);
        continue;
      }

      const client = await prisma.client.create({
        data: clientInfo,
      });

      if (wallet) {
        await prisma.wallet.create({
          data: {
            clientId: client.id,
            alignment: wallet.alignment,
            assetClasses: wallet.assetClasses,
          },
        });
      }

      if (goals && goals.length > 0) {
        await prisma.goal.createMany({
          data: goals.map((goal) => ({
            ...goal,
            clientId: client.id,
          })),
        });
      }

      if (insurances && insurances.length > 0) {
        await prisma.insurance.createMany({
          data: insurances.map((insurance) => ({
            ...insurance,
            clientId: client.id,
          })),
        });
      }

      console.log(`✅ Cliente ${clientData.name} criado com sucesso!`);
    }

    console.log("🎉 Seed de clientes concluído com sucesso!");
  } catch (error) {
    console.error("❌ Erro durante o seed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  seedClients()
    .then(() => {
      console.log("✨ Processo de seed finalizado!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Falha no seed:", error);
      process.exit(1);
    });
}

export { seedClients };
