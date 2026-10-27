"use client";

import { useState } from "react";
import { Body1, MessageBar, MessageBarBody } from "@fluentui/react-components";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { ColorSelector } from "@/components/product/ColorSelector";
import { DesignSelector } from "@/components/product/DesignSelector";
import { PriceSummary } from "@/components/product/PriceSummary";
import { ProductPreview } from "@/components/product/ProductPreview";
import { QuantitySelector } from "@/components/product/QuantitySelector";
import { SizeSelector } from "@/components/product/SizeSelector";
import { addToCart } from "@/features/cart/cartSlice";
import { useAppDispatch } from "@/lib/hooks";
import { formatUsd, lineTotal, unitPrice } from "@/lib/pricing";
import type { ProductOptions, ProductSummary } from "@/types/catalog";

type ProductBuilderProps = {
  product: ProductSummary;
  options: ProductOptions;
};

export function ProductBuilder({ product, options }: ProductBuilderProps) {
  const [selectedColorId, setSelectedColorId] = useState(
    () => findByName(options.colors, "White")?.id ?? options.colors[0]?.id ?? 0,
  );
  const [selectedSizeId, setSelectedSizeId] = useState(
    () => findByName(options.sizes, "Medium")?.id ?? options.sizes[0]?.id ?? 0,
  );
  const [selectedDesignId, setSelectedDesignId] = useState(
    () => findByName(options.designs, "Mountain Line")?.id ?? options.designs[0]?.id ?? 0,
  );
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const color = options.colors.find((option) => option.id === selectedColorId) ?? options.colors[0];
  const size = options.sizes.find((option) => option.id === selectedSizeId) ?? options.sizes[0];
  const design =
    options.designs.find((option) => option.id === selectedDesignId) ?? options.designs[0];

  const currentUnitPrice = unitPrice(product.basePrice, options.adjustments, {
    colorId: color?.id ?? selectedColorId,
    sizeId: size?.id ?? selectedSizeId,
    designId: design?.id ?? selectedDesignId,
  });
  const currentLineTotal = lineTotal(currentUnitPrice, quantity);

  function chooseColor(colorId: number) {
    setSelectedColorId(colorId);
    setAddedMessage(null);
  }

  function chooseSize(sizeId: number) {
    setSelectedSizeId(sizeId);
    setAddedMessage(null);
  }

  function chooseDesign(designId: number) {
    setSelectedDesignId(designId);
    setAddedMessage(null);
  }

  function changeQuantity(nextQuantity: number) {
    setQuantity(nextQuantity);
    setAddedMessage(null);
  }

  return (
    <section className="builder">
      <div className="builder-copy">
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <p>Base price {formatUsd(product.basePrice)}</p>
      </div>
      {color && design ? (
        <ProductPreview
          productName={product.name}
          colorName={color.name}
          hex={color.hex}
          artworkKey={design.artworkKey}
        />
      ) : null}
      <form
        className="builder-options"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <ColorSelector
          colors={options.colors}
          selectedId={selectedColorId}
          onSelect={chooseColor}
        />
        <SizeSelector sizes={options.sizes} selectedId={selectedSizeId} onSelect={chooseSize} />
        <DesignSelector
          designs={options.designs}
          adjustments={options.adjustments}
          selectedId={selectedDesignId}
          onSelect={chooseDesign}
        />
        <QuantitySelector
          quantity={quantity}
          min={1}
          max={options.maxQuantity}
          onChange={changeQuantity}
        />
        <PriceSummary
          unitPrice={currentUnitPrice}
          quantity={quantity}
          lineTotal={currentLineTotal}
        />
        <AddToCartButton
          onAdd={() => {
            if (!color || !size || !design) {
              return;
            }

            dispatch(
              addToCart({
                productId: product.id,
                colorId: color.id,
                sizeId: size.id,
                designId: design.id,
                quantity,
                maxQuantity: options.maxQuantity,
              }),
            );
            setAddedMessage("Added to cart");
          }}
        />
        {addedMessage ? (
          <div className="notice">
            <MessageBar intent="success" politeness="polite">
              <MessageBarBody>
                <Body1>{addedMessage}</Body1>
              </MessageBarBody>
            </MessageBar>
          </div>
        ) : null}
      </form>
    </section>
  );
}

function findByName<T extends { name: string }>(options: T[], name: string): T | undefined {
  return options.find((option) => option.name === name);
}
