"use client";

import { adjustmentAmount, formatUsd } from "@/lib/pricing";
import type { DesignOption, PriceAdjustment } from "@/types/catalog";

type DesignSelectorProps = {
  designs: DesignOption[];
  adjustments: PriceAdjustment[];
  selectedId: number;
  onSelect: (designId: number) => void;
};

export function DesignSelector({
  designs,
  adjustments,
  selectedId,
  onSelect,
}: DesignSelectorProps) {
  return (
    <fieldset className="option-group">
      <legend>Artwork</legend>
      <div className="choice-list">
        {designs.map((design) => {
          const selected = design.id === selectedId;
          const amount = adjustmentAmount(adjustments, "Design", design.id);
          return (
            <label key={design.id} className={selected ? "is-selected" : undefined}>
              <input
                type="radio"
                name="artwork"
                value={design.id}
                checked={selected}
                onChange={() => onSelect(design.id)}
              />
              <span>
                {design.name}, {formatUsd(amount)}
              </span>
              {selected ? <span className="selected-label">Selected</span> : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
