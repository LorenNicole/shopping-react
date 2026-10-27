"use client";

import type { ColorOption } from "@/types/catalog";

type ColorSelectorProps = {
  colors: ColorOption[];
  selectedId: number;
  onSelect: (colorId: number) => void;
};

export function ColorSelector({ colors, selectedId, onSelect }: ColorSelectorProps) {
  return (
    <fieldset className="option-group">
      <legend id="color-legend">Color</legend>
      <div className="color-options" role="radiogroup" aria-labelledby="color-legend">
        {colors.map((color) => {
          const selected = color.id === selectedId;
          return (
            <button
              key={color.id}
              type="button"
              role="radio"
              className="color-option"
              aria-checked={selected}
              aria-label={selected ? `${color.name}, selected` : color.name}
              onClick={() => onSelect(color.id)}
            >
              <span className="color-swatch" style={{ backgroundColor: color.hex }} />
              <span>{color.name}</span>
              {selected ? <span className="selected-label">Selected</span> : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
