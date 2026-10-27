"use client";

import { ShirtPreview } from "@/assets/ShirtPreview";

const artworkNames: Record<string, string> = {
  mountain: "Mountain Line",
  sun: "Sun Circle",
  wave: "Wave",
};

type ProductPreviewProps = {
  productName: string;
  colorName: string;
  hex: string;
  artworkKey: string;
};

export function ProductPreview({
  productName,
  colorName,
  hex,
  artworkKey,
}: ProductPreviewProps) {
  const artworkName = artworkNames[artworkKey] ?? artworkKey;

  return (
    <figure className="product-preview">
      <ShirtPreview hex={hex} artworkKey={artworkKey} />
      <figcaption>
        {productName}: {colorName} with {artworkName}
      </figcaption>
    </figure>
  );
}
