interface EventInput {
  type: string;
  value: number;
  frequency: "UNIQUE" | "MONTHLY" | "ANNUAL";
  startDate: string;
  endDate?: string;
}

interface InitialState {
  initialWealth: number;
  period: number;
}

interface MonthlyProjection {
  month: number;
  wealth: number;
  contributions: number;
  withdrawals: number;
}

interface ProjectionResult {
  finalWealth: number;
  totalContributions: number;
  totalWithdrawals: number;
  monthlyProjections: MonthlyProjection[];
}

export function simulateWealthCurve(
  initialState: InitialState,
  events: EventInput[],
  rate: number
): ProjectionResult {
  const { initialWealth, period } = initialState;
  const monthlyRate = rate / 12;

  let currentWealth = initialWealth;
  let totalContributions = 0;
  let totalWithdrawals = 0;
  const monthlyProjections: MonthlyProjection[] = [];

  for (let month = 1; month <= period; month++) {
    const currentDate = new Date();
    currentDate.setMonth(currentDate.getMonth() + month - 1);

    let monthlyContributions = 0;
    let monthlyWithdrawals = 0;

    for (const event of events) {
      const eventStartDate = new Date(event.startDate);
      const eventEndDate = event.endDate ? new Date(event.endDate) : null;

      if (currentDate < eventStartDate) {
        continue;
      }

      if (eventEndDate && currentDate > eventEndDate) {
        continue;
      }

      let shouldApplyEvent = false;

      switch (event.frequency) {
        case "UNIQUE":
          const monthsSinceStart = Math.floor(
            (currentDate.getTime() - eventStartDate.getTime()) /
              (1000 * 60 * 60 * 24 * 30.44)
          );
          shouldApplyEvent = monthsSinceStart === 0;
          break;

        case "MONTHLY":
          shouldApplyEvent = true;
          break;

        case "ANNUAL":
          const yearsSinceStart =
            (currentDate.getFullYear() - eventStartDate.getFullYear()) * 12 +
            (currentDate.getMonth() - eventStartDate.getMonth());
          shouldApplyEvent = yearsSinceStart % 12 === 0;
          break;
      }

      if (shouldApplyEvent) {
        if (event.value > 0) {
          monthlyContributions += event.value;
          totalContributions += event.value;
        } else {
          monthlyWithdrawals += Math.abs(event.value);
          totalWithdrawals += Math.abs(event.value);
        }
      }
    }

    currentWealth =
      currentWealth * (1 + monthlyRate) +
      monthlyContributions -
      monthlyWithdrawals;

    if (currentWealth < 0) {
      currentWealth = 0;
    }

    monthlyProjections.push({
      month,
      wealth: Math.round(currentWealth * 100) / 100,
      contributions: Math.round(monthlyContributions * 100) / 100,
      withdrawals: Math.round(monthlyWithdrawals * 100) / 100,
    });
  }

  return {
    finalWealth: Math.round(currentWealth * 100) / 100,
    totalContributions: Math.round(totalContributions * 100) / 100,
    totalWithdrawals: Math.round(totalWithdrawals * 100) / 100,
    monthlyProjections,
  };
}
