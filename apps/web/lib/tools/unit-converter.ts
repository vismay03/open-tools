export type UnitCategoryId =
  | "data"
  | "length"
  | "weight"
  | "temperature"
  | "time"
  | "speed";

export interface UnitDefinition {
  id: string;
  label: string;
  toBase: (value: number) => number;
  fromBase: (baseValue: number) => number;
}

export interface UnitCategoryConfig {
  id: UnitCategoryId;
  label: string;
  units: UnitDefinition[];
}

function linearUnit(id: string, label: string, factor: number): UnitDefinition {
  return {
    id,
    label,
    toBase: (v) => v * factor,
    fromBase: (b) => b / factor,
  };
}

export const UNIT_CATEGORIES: UnitCategoryConfig[] = [
  {
    id: "data",
    label: "Data Storage",
    units: [
      linearUnit("B", "Bytes (B)", 1),
      linearUnit("KB", "Kilobytes (KB, 10³)", 1e3),
      linearUnit("MB", "Megabytes (MB, 10⁶)", 1e6),
      linearUnit("GB", "Gigabytes (GB, 10⁹)", 1e9),
      linearUnit("TB", "Terabytes (TB, 10¹²)", 1e12),
      linearUnit("KiB", "Kibibytes (KiB, 2¹⁰)", 1024),
      linearUnit("MiB", "Mebibytes (MiB, 2²⁰)", 1024 ** 2),
      linearUnit("GiB", "Gibibytes (GiB, 2³⁰)", 1024 ** 3),
    ],
  },
  {
    id: "length",
    label: "Length",
    units: [
      linearUnit("mm", "Millimeters (mm)", 0.001),
      linearUnit("cm", "Centimeters (cm)", 0.01),
      linearUnit("m", "Meters (m)", 1),
      linearUnit("km", "Kilometers (km)", 1000),
      linearUnit("in", "Inches (in)", 0.0254),
      linearUnit("ft", "Feet (ft)", 0.3048),
      linearUnit("mi", "Miles (mi)", 1609.344),
    ],
  },
  {
    id: "weight",
    label: "Weight / Mass",
    units: [
      linearUnit("mg", "Milligrams (mg)", 0.001),
      linearUnit("g", "Grams (g)", 1),
      linearUnit("kg", "Kilograms (kg)", 1000),
      linearUnit("oz", "Ounces (oz)", 28.349523125),
      linearUnit("lb", "Pounds (lb)", 453.59237),
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [
      {
        id: "C",
        label: "Celsius (°C)",
        toBase: (c) => c,
        fromBase: (c) => c,
      },
      {
        id: "F",
        label: "Fahrenheit (°F)",
        toBase: (f) => ((f - 32) * 5) / 9,
        fromBase: (c) => (c * 9) / 5 + 32,
      },
      {
        id: "K",
        label: "Kelvin (K)",
        toBase: (k) => k - 273.15,
        fromBase: (c) => c + 273.15,
      },
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      linearUnit("ms", "Milliseconds (ms)", 0.001),
      linearUnit("s", "Seconds (s)", 1),
      linearUnit("min", "Minutes (min)", 60),
      linearUnit("h", "Hours (h)", 3600),
      linearUnit("d", "Days (d)", 86400),
    ],
  },
  {
    id: "speed",
    label: "Speed",
    units: [
      linearUnit("mps", "Meters/sec (m/s)", 1),
      linearUnit("kmh", "Kilometers/hr (km/h)", 1 / 3.6),
      linearUnit("mph", "Miles/hr (mph)", 0.44704),
      linearUnit("knot", "Knots (kn)", 0.514444),
    ],
  },
];

export function convertUnitValue(
  categoryId: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  value: number
): number | null {
  if (!Number.isFinite(value)) return null;
  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return null;
  const fromUnit = category.units.find((u) => u.id === fromUnitId);
  const toUnit = category.units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) return null;

  const base = fromUnit.toBase(value);
  return toUnit.fromBase(base);
}

export function formatConvertedNumber(value: number): string {
  if (Math.abs(value) >= 1e9 || (value !== 0 && Math.abs(value) < 1e-6)) {
    return value.toExponential(6);
  }
  return Number(value.toPrecision(10)).toString();
}
