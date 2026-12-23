/** GST: add to or remove from an amount, with CGST/SGST or IGST split. */

/**
 * Rates in force since 22 September 2025 (GST 2.0): 5% and 18% are the main
 * slabs, 40% applies to luxury and "sin" goods, and 0.25% / 3% are niche
 * rates (rough diamonds, gold and jewellery). The old 12% and 28% slabs were
 * removed, so they are not offered as presets.
 */
export const GST_RATES = [0, 0.25, 3, 5, 18, 40] as const;
export const GST_RATES_EFFECTIVE = "22 September 2025";

export type GstMode = "exclusive" | "inclusive";
export type SupplyType = "intra" | "inter";

export interface GstResult {
  net: number;
  gst: number;
  gross: number;
  cgst: number;
  sgst: number;
  igst: number;
  steps: string[];
}

export function calculateGst({
  amount,
  rate,
  mode,
  supply,
}: {
  amount: number;
  rate: number;
  mode: GstMode;
  supply: SupplyType;
}): GstResult {
  if (!(amount > 0)) throw new Error("Amount must be greater than 0");
  if (rate < 0 || rate > 100)
    throw new Error("GST rate must be between 0% and 100%");

  let net: number;
  let gst: number;
  const steps: string[] = [];
  if (mode === "exclusive") {
    net = amount;
    gst = (amount * rate) / 100;
    steps.push(`GST = ${amount} × ${rate} ÷ 100 = ${gst}`);
  } else {
    net = (amount * 100) / (100 + rate);
    gst = amount - net;
    steps.push(
      `Net amount = ${amount} × 100 ÷ (100 + ${rate}) = ${net}`,
      `GST = ${amount} − net amount = ${gst}`,
    );
  }
  const gross = net + gst;
  const half = gst / 2;
  return {
    net,
    gst,
    gross,
    cgst: supply === "intra" ? half : 0,
    sgst: supply === "intra" ? half : 0,
    igst: supply === "inter" ? gst : 0,
    steps,
  };
}
