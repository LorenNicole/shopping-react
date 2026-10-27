export type OptionType = "Color" | "Size" | "Design";

export interface ProductSummary {
  id: number;
  name: string;
  description: string;
  basePrice: number;
}

export interface ColorOption {
  id: number;
  name: string;
  hex: string;
  sortOrder: number;
}

export interface SizeOption {
  id: number;
  name: string;
  abbreviation: string;
  sortOrder: number;
}

export interface DesignOption {
  id: number;
  name: string;
  artworkKey: string;
  sortOrder: number;
}

export interface PriceAdjustment {
  optionType: OptionType;
  optionId: number;
  amount: number;
}

export interface ProductOptions {
  colors: ColorOption[];
  sizes: SizeOption[];
  designs: DesignOption[];
  adjustments: PriceAdjustment[];
  shippingFlatRate: number;
  maxQuantity: number;
}
