// utils/bandColors.js
const PLOTLY_DEFAULT_COLORS = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
  "#e377c2",
  "#7f7f7f",
  "#bcbd22",
  "#17becf",
];

// builds a common color map to keep colors in order.
export function buildBandColorMap(dhvaData, fermiData) {
  const fallbackColor = (bandNumber) => {
    const GOLDEN_ANGLE = 137.508;
    const hue = (bandNumber * GOLDEN_ANGLE) % 360;
    return `hsl(${hue},42%,52%)`;
  };

  const dhvaBands =
    dhvaData?.skeaf_workchains?.flatMap((wc) =>
      wc.bands.map((b) => b.band_number),
    ) ?? [];

  const fermiBands =
    fermiData?.bands?.map((b) => parseInt(b.field.replace("Band ", ""))) ?? [];

  const allBands = [...new Set([...dhvaBands, ...fermiBands])].sort(
    (a, b) => a - b,
  );

  const map = {};
  allBands.forEach((bandNumber, i) => {
    map[bandNumber] =
      i < PLOTLY_DEFAULT_COLORS.length
        ? PLOTLY_DEFAULT_COLORS[i]
        : fallbackColor(bandNumber);
  });

  return map;
}

// Fermi level slider range, +-eV around the Fermi energy.
export const FERMI_WINDOW = 2;

// BXSF holds every band; keep only those reaching the slider window, as the
// old JSON export did (also keeps the band colours in step with dHvA).
export function keepBandsNearFermi(data, window = FERMI_WINDOW) {
  const lo = data.fermiEnergy - window;
  const hi = data.fermiEnergy + window;
  const bands = data.bands.filter((b) => {
    let min = Infinity;
    let max = -Infinity;
    for (const v of b.data) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
    return max >= lo && min <= hi;
  });
  return { ...data, bands };
}
