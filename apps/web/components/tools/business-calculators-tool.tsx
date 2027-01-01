"use client";

import { useMemo, useState } from "react";

import {
  calculateBreakEven,
  calculateCommission,
  calculateConversionRate,
  calculateCtr,
  calculateMarkup,
  calculateProfitMargin,
  calculateRevenueProjection,
  calculateRoas,
  calculateRoi,
  convertSalary,
  type PayPeriod,
} from "@/lib/tools/business-calculators";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-muted/20 p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-xl font-bold">{value}</div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  step = "any",
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  step?: string;
}) {
  return (
    <label className="block space-y-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <Input
        type="number"
        min={min}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="font-mono"
      />
    </label>
  );
}

export function ProfitMarginCalculatorTool() {
  const [cost, setCost] = useState(40);
  const [price, setPrice] = useState(100);
  const res = useMemo(() => calculateProfitMargin(cost, price), [cost, price]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField label="Cost ($)" value={cost} onChange={setCost} />
          <NumberField label="Selling Price ($)" value={price} onChange={setPrice} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Results</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile label="Gross Profit" value={`$${res.profit.toFixed(2)}`} />
          <MetricTile label="Profit Margin" value={`${res.marginPct.toFixed(2)}%`} />
          <MetricTile label="Markup" value={`${res.markupPct.toFixed(2)}%`} />
        </CardContent>
      </Card>
    </div>
  );
}

export function MarkupCalculatorTool() {
  const [cost, setCost] = useState(60);
  const [markup, setMarkup] = useState(50);
  const res = useMemo(() => calculateMarkup(cost, markup), [cost, markup]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField label="Item Cost ($)" value={cost} onChange={setCost} />
          <NumberField label="Markup (%)" value={markup} onChange={setMarkup} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Results</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile label="Selling Price" value={`$${res.sellingPrice.toFixed(2)}`} />
          <MetricTile label="Gross Profit" value={`$${res.profit.toFixed(2)}`} />
          <MetricTile label="Gross Margin" value={`${res.marginPct.toFixed(2)}%`} />
        </CardContent>
      </Card>
    </div>
  );
}

export function BreakEvenCalculatorTool() {
  const [fixed, setFixed] = useState(5000);
  const [variable, setVariable] = useState(15);
  const [price, setPrice] = useState(40);
  const res = useMemo(
    () => calculateBreakEven(fixed, variable, price),
    [fixed, variable, price]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Cost &amp; Price</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField label="Fixed Costs ($)" value={fixed} onChange={setFixed} />
          <NumberField
            label="Variable Cost per Unit ($)"
            value={variable}
            onChange={setVariable}
          />
          <NumberField label="Selling Price per Unit ($)" value={price} onChange={setPrice} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Break-even Point</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile
            label="Units Needed"
            value={res.feasible ? String(res.units) : "N/A"}
          />
          <MetricTile
            label="Break-even Revenue"
            value={res.feasible ? `$${res.revenue.toFixed(2)}` : "N/A"}
          />
          <MetricTile
            label="Contribution / Unit"
            value={`$${res.contributionMargin.toFixed(2)}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function RevenueCalculatorTool() {
  const [monthly, setMonthly] = useState(10000);
  const [growth, setGrowth] = useState(8);
  const [months, setMonths] = useState(12);
  const res = useMemo(
    () =>
      calculateRevenueProjection(
        monthly,
        growth,
        Math.min(36, Math.max(1, months))
      ),
    [monthly, growth, months]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Growth Assumptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <NumberField
              label="Current Monthly Revenue ($)"
              value={monthly}
              onChange={setMonthly}
            />
            <NumberField
              label="Monthly Growth Rate (%)"
              value={growth}
              onChange={setGrowth}
              min={-99}
            />
            <NumberField
              label="Months (1-36)"
              value={months}
              onChange={setMonths}
              min={1}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Projection Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <MetricTile
              label={`Month ${res.schedule.length} MRR`}
              value={`$${res.endMonthlyRevenue.toFixed(0)}`}
            />
            <MetricTile
              label="Projected ARR"
              value={`$${res.annualizedRunRate.toFixed(0)}`}
            />
            <MetricTile
              label="Cumulative Revenue"
              value={`$${res.totalPeriodRevenue.toFixed(0)}`}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Month-by-Month Schedule</CardTitle>
        </CardHeader>
        <CardContent className="max-h-[300px] overflow-auto">
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {res.schedule.map((row) => (
              <div
                key={row.month}
                className="rounded-lg border bg-muted/20 p-2.5 text-xs"
              >
                <div className="text-muted-foreground">Month {row.month}</div>
                <div className="font-mono font-semibold">
                  ${row.revenue.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function CommissionCalculatorTool() {
  const [sales, setSales] = useState(25000);
  const [rate, setRate] = useState(10);
  const [base, setBase] = useState(3500);
  const res = useMemo(
    () => calculateCommission(sales, rate, base),
    [sales, rate, base]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Compensation Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField label="Total Sales ($)" value={sales} onChange={setSales} />
          <NumberField label="Commission Rate (%)" value={rate} onChange={setRate} />
          <NumberField label="Base Pay ($)" value={base} onChange={setBase} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Earnings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile label="Commission" value={`$${res.commission.toFixed(2)}`} />
          <MetricTile
            label="Total Earnings"
            value={`$${res.totalEarnings.toFixed(2)}`}
          />
          <MetricTile
            label="Commission Share"
            value={`${res.commissionSharePct.toFixed(1)}%`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function SalaryConverterTool() {
  const [amount, setAmount] = useState(45);
  const [period, setPeriod] = useState<PayPeriod>("hourly");
  const [hours, setHours] = useState(40);
  const [weeks, setWeeks] = useState(52);
  const res = useMemo(
    () => convertSalary(amount, period, hours, weeks),
    [amount, period, hours, weeks]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 py-4">
          <div className="flex flex-wrap gap-1.5">
            {(["hourly", "weekly", "biweekly", "monthly", "annual"] as const).map(
              (p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={period === p ? "default" : "outline"}
                  onClick={() => setPeriod(p)}
                >
                  {p}
                </Button>
              )
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <NumberField
              label={`Amount (${period})`}
              value={amount}
              onChange={setAmount}
            />
            <NumberField label="Hours / Week" value={hours} onChange={setHours} min={1} />
            <NumberField label="Weeks / Year" value={weeks} onChange={setWeeks} min={1} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricTile label="Hourly" value={`$${res.hourly.toFixed(2)}`} />
        <MetricTile label="Daily" value={`$${res.daily.toFixed(2)}`} />
        <MetricTile label="Weekly" value={`$${res.weekly.toFixed(2)}`} />
        <MetricTile label="Biweekly" value={`$${res.biweekly.toFixed(2)}`} />
        <MetricTile label="Monthly" value={`$${res.monthly.toFixed(2)}`} />
        <MetricTile label="Annual" value={`$${res.annual.toFixed(2)}`} />
      </div>
    </div>
  );
}

export function RoiCalculatorTool() {
  const [invested, setInvested] = useState(10000);
  const [returned, setReturned] = useState(14500);
  const [years, setYears] = useState(2);
  const res = useMemo(
    () => calculateRoi(invested, returned, years),
    [invested, returned, years]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Investment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField
            label="Amount Invested ($)"
            value={invested}
            onChange={setInvested}
          />
          <NumberField
            label="Final Value Returned ($)"
            value={returned}
            onChange={setReturned}
          />
          <NumberField label="Time Period (Years)" value={years} onChange={setYears} min={0.1} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Return</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile label="Net Profit" value={`$${res.netProfit.toFixed(2)}`} />
          <MetricTile label="Total ROI" value={`${res.roiPercent.toFixed(2)}%`} />
          <MetricTile
            label="Annualized ROI"
            value={`${res.annualizedRoiPercent.toFixed(2)}%`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function RoasCalculatorTool() {
  const [adSpend, setAdSpend] = useState(2000);
  const [adRevenue, setAdRevenue] = useState(8400);
  const res = useMemo(
    () => calculateRoas(adSpend, adRevenue),
    [adSpend, adRevenue]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Campaign Numbers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField label="Ad Spend ($)" value={adSpend} onChange={setAdSpend} />
          <NumberField
            label="Revenue Attributed to Ads ($)"
            value={adRevenue}
            onChange={setAdRevenue}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">ROAS</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile label="ROAS Ratio" value={`${res.ratio.toFixed(2)}x`} />
          <MetricTile label="ROAS Percent" value={`${res.percent.toFixed(0)}%`} />
          <MetricTile
            label="Net After Ad Spend"
            value={`$${res.netAfterSpend.toFixed(2)}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function ConversionRateCalculatorTool() {
  const [visitors, setVisitors] = useState(12500);
  const [conversions, setConversions] = useState(425);
  const [spend, setSpend] = useState(1500);
  const res = useMemo(
    () => calculateConversionRate(visitors, conversions, spend),
    [visitors, conversions, spend]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Funnel Inputs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField label="Total Visitors" value={visitors} onChange={setVisitors} />
          <NumberField label="Conversions" value={conversions} onChange={setConversions} />
          <NumberField
            label="Optional Campaign Spend ($)"
            value={spend}
            onChange={setSpend}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Results</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <MetricTile
            label="Conversion Rate"
            value={`${res.ratePercent.toFixed(2)}%`}
          />
          <MetricTile
            label="Cost / Conversion"
            value={`$${res.costPerConversion.toFixed(2)}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function CtrCalculatorTool() {
  const [impressions, setImpressions] = useState(50000);
  const [clicks, setClicks] = useState(1350);
  const [spend, setSpend] = useState(600);
  const res = useMemo(
    () => calculateCtr(impressions, clicks, spend),
    [impressions, clicks, spend]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Ad Metrics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <NumberField
            label="Impressions"
            value={impressions}
            onChange={setImpressions}
          />
          <NumberField label="Clicks" value={clicks} onChange={setClicks} />
          <NumberField
            label="Optional Ad Spend ($)"
            value={spend}
            onChange={setSpend}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Results</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <MetricTile label="CTR" value={`${res.ctrPercent.toFixed(2)}%`} />
          <MetricTile label="CPC" value={`$${res.cpc.toFixed(2)}`} />
          <MetricTile label="CPM" value={`$${res.cpm.toFixed(2)}`} />
        </CardContent>
      </Card>
    </div>
  );
}
