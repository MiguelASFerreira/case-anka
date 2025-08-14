import { simulateWealthCurve } from "./simulate-wealth-curve";

describe("simulateWealthCurve", () => {
  it("should calculate wealth curve with initial wealth only", () => {
    const initialState = {
      initialWealth: 100000,
      period: 12,
    };
    const events: any[] = [];
    const rate = 0.08;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.finalWealth).toBeGreaterThan(100000);
    expect(result.totalContributions).toBe(0);
    expect(result.totalWithdrawals).toBe(0);
    expect(result.monthlyProjections).toHaveLength(12);

    expect(result.monthlyProjections[0].wealth).toBeCloseTo(100666.67, 1);
    expect(result.monthlyProjections[0].contributions).toBe(0);
    expect(result.monthlyProjections[0].withdrawals).toBe(0);
  });

  it("should handle monthly contributions", () => {
    const initialState = {
      initialWealth: 50000,
      period: 6,
    };
    const events = [
      {
        type: "CONTRIBUTION",
        value: 1000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0.06;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBe(6000);
    expect(result.totalWithdrawals).toBe(0);
    expect(result.finalWealth).toBeGreaterThan(56000);

    result.monthlyProjections.forEach((projection) => {
      expect(projection.contributions).toBe(1000);
      expect(projection.withdrawals).toBe(0);
    });
  });

  it("should handle monthly withdrawals", () => {
    const initialState = {
      initialWealth: 100000,
      period: 12,
    };
    const events = [
      {
        type: "WITHDRAWAL",
        value: -2000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0.08;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBe(0);
    expect(result.totalWithdrawals).toBe(24000);
    expect(result.finalWealth).toBeLessThan(100000);

    result.monthlyProjections.forEach((projection) => {
      expect(projection.contributions).toBe(0);
      expect(projection.withdrawals).toBe(2000);
    });
  });

  it("should handle annual events", () => {
    const initialState = {
      initialWealth: 100000,
      period: 24,
    };
    const startDate = new Date();
    const events = [
      {
        type: "ANNUAL_BONUS",
        value: 10000,
        frequency: "ANNUAL" as const,
        startDate: startDate.toISOString(),
      },
    ];
    const rate = 0.06;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBe(20000);

    const contributionMonths = result.monthlyProjections.filter(
      (p) => p.contributions > 0
    );
    expect(contributionMonths).toHaveLength(2);
  });

  it("should handle unique events", () => {
    const initialState = {
      initialWealth: 80000,
      period: 12,
    };
    const startDate = new Date();

    const events = [
      {
        type: "INHERITANCE",
        value: 50000,
        frequency: "UNIQUE" as const,
        startDate: startDate.toISOString(),
      },
    ];
    const rate = 0.05;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBeGreaterThan(0);
    expect(result.totalContributions).toBeLessThanOrEqual(50000);

    const contributionMonths = result.monthlyProjections.filter(
      (p) => p.contributions > 0
    );
    expect(contributionMonths.length).toBeGreaterThanOrEqual(1);
  });

  it("should handle events with end dates", () => {
    const initialState = {
      initialWealth: 100000,
      period: 12,
    };
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 6);

    const events = [
      {
        type: "TEMPORARY_INCOME",
        value: 3000,
        frequency: "MONTHLY" as const,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    ];
    const rate = 0.08;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBeLessThan(36000);
    expect(result.totalContributions).toBeGreaterThan(15000);
  });

  it("should handle multiple simultaneous events", () => {
    const initialState = {
      initialWealth: 100000,
      period: 12,
    };
    const events = [
      {
        type: "SALARY",
        value: 5000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
      {
        type: "EXPENSES",
        value: -3000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
      {
        type: "BONUS",
        value: 10000,
        frequency: "ANNUAL" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0.06;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBe(70000);
    expect(result.totalWithdrawals).toBe(36000);
    expect(result.finalWealth).toBeGreaterThan(130000);
  });

  it("should handle zero or negative wealth scenarios", () => {
    const initialState = {
      initialWealth: 10000,
      period: 12,
    };
    const events = [
      {
        type: "LARGE_EXPENSE",
        value: -15000,
        frequency: "UNIQUE" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0.05;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.finalWealth).toBe(0);
    expect(result.totalWithdrawals).toBe(15000);

    const zeroWealthMonth = result.monthlyProjections.find(
      (p) => p.wealth === 0
    );
    expect(zeroWealthMonth).toBeDefined();
  });

  it("should round values correctly", () => {
    const initialState = {
      initialWealth: 100000,
      period: 3,
    };
    const events = [
      {
        type: "CONTRIBUTION",
        value: 1000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0.08;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(typeof result.finalWealth).toBe("number");
    expect(typeof result.totalContributions).toBe("number");
    expect(result.finalWealth).toBeGreaterThan(100000);
    expect(result.totalContributions).toBe(3000);

    result.monthlyProjections.forEach((projection) => {
      expect(typeof projection.wealth).toBe("number");
      expect(typeof projection.contributions).toBe("number");
      expect(typeof projection.withdrawals).toBe("number");
    });
  });

  it("should handle events that start in the future", () => {
    const initialState = {
      initialWealth: 50000,
      period: 12,
    };
    const futureDate = new Date();
    futureDate.setMonth(futureDate.getMonth() + 6);

    const events = [
      {
        type: "FUTURE_INCOME",
        value: 2000,
        frequency: "MONTHLY" as const,
        startDate: futureDate.toISOString(),
      },
    ];
    const rate = 0.06;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBeLessThan(24000);
    expect(result.totalContributions).toBeGreaterThan(0);

    const earlyMonths = result.monthlyProjections.slice(0, 5);
    earlyMonths.forEach((month) => {
      expect(month.contributions).toBe(0);
    });
  });

  it("should handle zero rate scenarios", () => {
    const initialState = {
      initialWealth: 100000,
      period: 12,
    };
    const events = [
      {
        type: "CONTRIBUTION",
        value: 1000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.finalWealth).toBe(112000);
    expect(result.totalContributions).toBe(12000);
  });

  it("should handle edge case with very short period", () => {
    const initialState = {
      initialWealth: 50000,
      period: 1,
    };
    const events = [
      {
        type: "CONTRIBUTION",
        value: 5000,
        frequency: "MONTHLY" as const,
        startDate: new Date().toISOString(),
      },
    ];
    const rate = 0.12;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.monthlyProjections).toHaveLength(1);
    expect(result.totalContributions).toBe(5000);
    expect(result.finalWealth).toBeGreaterThan(55000);
  });

  it("should handle complex event timing scenarios", () => {
    const initialState = {
      initialWealth: 100000,
      period: 36,
    };

    const baseDate = new Date();
    const events = [
      {
        type: "MONTHLY_SALARY",
        value: 4000,
        frequency: "MONTHLY" as const,
        startDate: baseDate.toISOString(),
      },
      {
        type: "ANNUAL_BONUS",
        value: 20000,
        frequency: "ANNUAL" as const,
        startDate: baseDate.toISOString(),
      },
      {
        type: "ONE_TIME_EXPENSE",
        value: -15000,
        frequency: "UNIQUE" as const,
        startDate: new Date(
          baseDate.getTime() + 6 * 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    ];
    const rate = 0.07;

    const result = simulateWealthCurve(initialState, events, rate);

    expect(result.totalContributions).toBe(36 * 4000 + 3 * 20000);
    expect(result.totalWithdrawals).toBe(15000);
    expect(result.finalWealth).toBeGreaterThan(200000);
  });
});
