import { prisma } from "../lib/prisma";

interface Suggestion {
  type: string;
  description: string;
  priority: "alta" | "media" | "baixa";
  category: string;
}

function getAlignmentCategory(
  alignmentPercentage: number
): "verde" | "amarelo-claro" | "amarelo-escuro" | "vermelho" {
  if (alignmentPercentage > 90) return "verde";
  if (alignmentPercentage >= 70) return "amarelo-claro";
  if (alignmentPercentage >= 50) return "amarelo-escuro";
  return "vermelho";
}

function generateSuggestions(
  alignmentPercentage: number,
  assetClasses: Record<string, number> | null,
  totalWealth: number,
  goals: any[]
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  if (alignmentPercentage < 50) {
    suggestions.push({
      type: "rebalanceamento",
      description:
        "Sua carteira está muito desalinhada. Recomendamos um rebalanceamento urgente para reduzir riscos.",
      priority: "alta",
      category: "carteira",
    });
  }

  if (alignmentPercentage >= 50 && alignmentPercentage < 70) {
    suggestions.push({
      type: "ajuste",
      description:
        "Considere pequenos ajustes na alocação para melhorar o alinhamento da carteira.",
      priority: "media",
      category: "carteira",
    });
  }

  if (alignmentPercentage >= 70 && alignmentPercentage <= 90) {
    suggestions.push({
      type: "monitoramento",
      description:
        "Carteira bem alinhada. Continue monitorando e faça ajustes conforme necessário.",
      priority: "baixa",
      category: "carteira",
    });
  }

  if (alignmentPercentage > 90) {
    suggestions.push({
      type: "manutencao",
      description:
        "Excelente alinhamento! Mantenha a estratégia atual e revise periodicamente.",
      priority: "baixa",
      category: "carteira",
    });
  }

  if (assetClasses) {
    const totalAllocation = Object.values(assetClasses).reduce(
      (sum, value) => sum + value,
      0
    );

    if (totalAllocation > 0) {
      const percentages = Object.entries(assetClasses).map(([key, value]) => ({
        asset: key,
        percentage: (value / totalAllocation) * 100,
      }));

      const rendaFixa =
        percentages.find((p) => p.asset === "renda-fixa")?.percentage || 0;
      const acoes =
        percentages.find((p) => p.asset === "acoes")?.percentage || 0;
      const fundosImobiliarios =
        percentages.find((p) => p.asset === "fundos-imobiliarios")
          ?.percentage || 0;
      const internacional =
        percentages.find((p) => p.asset === "internacional")?.percentage || 0;

      if (rendaFixa < 30) {
        suggestions.push({
          type: "alocacao",
          description:
            "Considere aumentar a alocação em renda fixa para reduzir o risco da carteira.",
          priority: "media",
          category: "alocacao",
        });
      }

      if (acoes > 50) {
        suggestions.push({
          type: "alocacao",
          description:
            "Alta concentração em ações. Considere diversificar para reduzir a volatilidade.",
          priority: "alta",
          category: "alocacao",
        });
      }

      if (internacional < 5) {
        suggestions.push({
          type: "diversificacao",
          description:
            "Considere aumentar a exposição internacional para melhor diversificação.",
          priority: "media",
          category: "diversificacao",
        });
      }
    }
  }

  if (goals.length === 0) {
    suggestions.push({
      type: "planejamento",
      description:
        "Defina metas financeiras específicas para orientar melhor seus investimentos.",
      priority: "alta",
      category: "planejamento",
    });
  }

  if (goals.length > 0) {
    const nearTermGoals = goals.filter((goal) => {
      const targetDate = new Date(goal.targetDate);
      const now = new Date();
      const monthsDiff =
        (targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30);
      return monthsDiff <= 12;
    });

    if (nearTermGoals.length > 0 && alignmentPercentage < 80) {
      suggestions.push({
        type: "meta",
        description:
          "Você tem metas de curto prazo. Considere aumentar a alocação em investimentos mais conservadores.",
        priority: "alta",
        category: "planejamento",
      });
    }
  }

  if (
    totalWealth > 1000000 &&
    (!assetClasses || Object.keys(assetClasses).length < 3)
  ) {
    suggestions.push({
      type: "diversificacao",
      description:
        "Com seu patrimônio atual, considere diversificar em mais classes de ativos.",
      priority: "media",
      category: "diversificacao",
    });
  }

  return suggestions;
}

export async function getClientSuggestions(clientId: string) {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      wallet: true,
      goals: true,
    },
  });

  if (!client) {
    throw new Error("Cliente não encontrado.");
  }

  const alignmentPercentage = Math.round((client.wallet?.alignment || 0) * 100);
  const alignmentCategory = getAlignmentCategory(alignmentPercentage);

  const suggestions = generateSuggestions(
    alignmentPercentage,
    client.wallet?.assetClasses as Record<string, number> | null,
    client.totalWealth,
    client.goals
  );

  return {
    clientId,
    alignmentPercentage,
    alignmentCategory,
    suggestions,
  };
}
