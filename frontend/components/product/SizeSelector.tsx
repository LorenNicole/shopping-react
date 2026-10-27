"use client";

import type { SizeOption } from "@/types/catalog";

type SizeSelectorProps = {
  sizes: SizeOption[];
  selectedId: number;
  onSelect: (sizeId: number) => void;
};

export function SizeSelector({ sizes, selectedId, onSelect }: SizeSelectorProps) {
  return (
    <fieldset className="option-group">
      <legend>Size</legend>
      <div className="choice-list">
        {sizes.map((size) => {
          const selected = size.id === selectedId;
          return (
            <label key={size.id} className={selected ? "is-selected" : undefined}>
              <input
                type="radio"
                name="size"
                value={size.id}
                checked={selected}
                onChange={() => onSelect(size.id)}
              />
              <span>
                {size.name} ({size.abbreviation})
              </span>
              {selected ? <span className="selected-label">Selected</span> : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
