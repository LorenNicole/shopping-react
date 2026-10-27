import type { OptionType, PriceAdjustment } from "@/types/catalog";

export interface PriceSelection {
  colorId: number;
  sizeId: number;
  designId: number;
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatUsd(amount: number): string {
  return usdFormatter.format(amount);
}

export function unitPrice(
  basePrice: number,
  adjustments: PriceAdjustment[],
  selection: PriceSelection,
): number {
  const indexed = indexAdjustments(adjustments);
  return roundMoney(
    basePrice +
      lookup(indexed, "Color", selection.colorId) +
      lookup(indexed, "Size", selection.sizeId) +
      lookup(indexed, "Design", selection.designId),
  );
}

export function lineTotal(unitPriceAmount: number, quantity: number): number {
  return roundMoney(unitPriceAmount * quantity);
}

export function adjustmentAmount(
  adjustments: PriceAdjustment[],
  optionType: OptionType,
  optionId: number,
): number {
  return lookup(indexAdjustments(adjustments), optionType, optionId);
}

function indexAdjustments(adjustments: PriceAdjustment[]): Map<string, number> {
  const indexed = new Map<string, number>();
  for (const adjustment of adjustments) {
    indexed.set(adjustmentKey(adjustment.optionType, adjustment.optionId), adjustment.amount);
  }
  return indexed;
}

function lookup(
  indexed: Map<string, number>,
  optionType: OptionType,
  optionId: number,
): number {
  return indexed.get(adjustmentKey(optionType, optionId)) ?? 0;
}

function adjustmentKey(optionType: OptionType, optionId: number): string {
  return `${optionType}:${optionId}`;
}

function roundMoney(amount: number): number {
  const sign = amount < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(amount) * 100)) / 100;
}
