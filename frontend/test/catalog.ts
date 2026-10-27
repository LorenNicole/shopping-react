import type { ProductOptions, ProductSummary } from "@/types/catalog";

export const shirt: ProductSummary = {
  id: 1,
  name: "Classic Cotton T-shirt",
  description: "A soft cotton shirt with a preset artwork print on the chest.",
  basePrice: 28,
};

export const shirtOptions: ProductOptions = {
  colors: [
    { id: 1, name: "White", hex: "#F4F1EA", sortOrder: 1 },
    { id: 2, name: "Navy", hex: "#1B3A4B", sortOrder: 2 },
    { id: 3, name: "Forest", hex: "#1F4D3A", sortOrder: 3 },
    { id: 4, name: "Sand", hex: "#E4D5B7", sortOrder: 4 },
  ],
  sizes: [
    { id: 1, name: "Small", abbreviation: "S", sortOrder: 1 },
    { id: 2, name: "Medium", abbreviation: "M", sortOrder: 2 },
    { id: 3, name: "Large", abbreviation: "L", sortOrder: 3 },
    { id: 4, name: "Extra Large", abbreviation: "XL", sortOrder: 4 },
  ],
  designs: [
    { id: 1, name: "Mountain Line", artworkKey: "mountain", sortOrder: 1 },
    { id: 2, name: "Sun Circle", artworkKey: "sun", sortOrder: 2 },
    { id: 3, name: "Wave", artworkKey: "wave", sortOrder: 3 },
  ],
  adjustments: [
    { optionType: "Color", optionId: 2, amount: 2 },
    { optionType: "Color", optionId: 3, amount: 2 },
    { optionType: "Size", optionId: 4, amount: 3 },
    { optionType: "Design", optionId: 2, amount: 4 },
    { optionType: "Design", optionId: 3, amount: 6 },
  ],
  shippingFlatRate: 5,
  maxQuantity: 10,
};
