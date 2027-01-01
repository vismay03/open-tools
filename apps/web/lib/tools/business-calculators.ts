export function calculateProfitMargin(cost: number, revenue: number) {
  const profit = revenue - cost;
  const marginPct = revenue !== 0 ? (profit / revenue) * 100 : 0;
  const markupPct = cost !== 0 ? (profit / cost) * 100 : 0;
  return { profit, marginPct, markupPct };
}

export function calculateMarkup(cost: number, markupPercent: number) {
  const profit = cost * (markupPercent / 100);
  const sellingPrice = cost + profit;
  const marginPct = sellingPrice !== 0 ? (profit / sellingPrice) * 100 : 0;
  return { sellingPrice, profit, marginPct };
}

export function calculateBreakEven(
  fixedCosts: number,
  variableCostPerUnit: number,
  pricePerUnit: number
) {
  const contributionMargin = pricePerUnit - variableCostPerUnit;
  if (contributionMargin <= 0) {
    return {
      feasible: false as const,
      contributionMargin,
      units: Infinity,
      revenue: Infinity,
    };
  }
  const units = Math.ceil(fixedCosts / contributionMargin);
  const exactUnits = fixedCosts / contributionMargin;
  return {
    feasible: true as const,
    contributionMargin,
    units,
    exactUnits,
    revenue: exactUnits * pricePerUnit,
  };
}

export interface RevenueProjectionMonth {
  month: number;
  revenue: number;
  cumulative: number;
}

export function calculateRevenueProjection(
  startingMonthlyRevenue: number,
  monthlyGrowthPercent: number,
  months = 12
) {
  const rate = 1 + monthlyGrowthPercent / 100;
  const schedule: RevenueProjectionMonth[] = [];
  let current = startingMonthlyRevenue;
  let cumulative = 0;

  for (let m = 1; m <= months; m++) {
    if (m > 1) {
      current = current * rate;
    }
    cumulative += current;
    schedule.push({ month: m, revenue: current, cumulative });
  }

  const endMonthlyRevenue = schedule[schedule.length - 1]?.revenue ?? startingMonthlyRevenue;
  return {
    startingMonthlyRevenue,
    endMonthlyRevenue,
    annualizedRunRate: endMonthlyRevenue * 12,
    totalPeriodRevenue: cumulative,
    schedule,
  };
}

export function calculateCommission(
  salesAmount: number,
  commissionPercent: number,
  baseSalary = 0
) {
  const commission = salesAmount * (commissionPercent / 100);
  const totalEarnings = baseSalary + commission;
  const commissionSharePct =
    totalEarnings > 0 ? (commission / totalEarnings) * 100 : 0;
  return { commission, totalEarnings, commissionSharePct };
}

export type PayPeriod = "hourly" | "weekly" | "biweekly" | "monthly" | "annual";

export function convertSalary(
  amount: number,
  period: PayPeriod,
  hoursPerWeek = 40,
  weeksPerYear = 52
) {
  const safeHours = Math.max(1, hoursPerWeek);
  const safeWeeks = Math.max(1, weeksPerYear);
  const annualHours = safeHours * safeWeeks;

  let annual = 0;
  switch (period) {
    case "hourly":
      annual = amount * annualHours;
      break;
    case "weekly":
      annual = amount * safeWeeks;
      break;
    case "biweekly":
      annual = amount * (safeWeeks / 2);
      break;
    case "monthly":
      annual = amount * 12;
      break;
    case "annual":
      annual = amount;
      break;
  }

  return {
    hourly: annual / annualHours,
    daily: annual / (safeWeeks * 5),
    weekly: annual / safeWeeks,
    biweekly: annual / (safeWeeks / 2),
    monthly: annual / 12,
    annual,
  };
}

export function calculateRoi(
  invested: number,
  returned: number,
  years = 1
) {
  const netProfit = returned - invested;
  const roiPercent = invested > 0 ? (netProfit / invested) * 100 : 0;
  const safeYears = Math.max(0.01, years);
  const annualizedRoiPercent =
    invested > 0 && returned > 0
      ? (Math.pow(returned / invested, 1 / safeYears) - 1) * 100
      : 0;
  return { netProfit, roiPercent, annualizedRoiPercent };
}

export function calculateRoas(adSpend: number, revenueFromAds: number) {
  const ratio = adSpend > 0 ? revenueFromAds / adSpend : 0;
  const percent = ratio * 100;
  const netAfterSpend = revenueFromAds - adSpend;
  return { ratio, percent, netAfterSpend };
}

export function calculateConversionRate(
  visitors: number,
  conversions: number,
  totalCost = 0
) {
  const ratePercent = visitors > 0 ? (conversions / visitors) * 100 : 0;
  const costPerConversion = conversions > 0 ? totalCost / conversions : 0;
  return { ratePercent, costPerConversion };
}

export function calculateCtr(
  impressions: number,
  clicks: number,
  totalSpend = 0
) {
  const ctrPercent = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const cpc = clicks > 0 ? totalSpend / clicks : 0;
  const cpm = impressions > 0 ? (totalSpend / impressions) * 1000 : 0;
  return { ctrPercent, cpc, cpm };
}
