"use client";

type AddToCartButtonProps = {
  disabled?: boolean;
  pendingLabel?: string;
  onAdd: () => void;
};

export function AddToCartButton({
  disabled = false,
  pendingLabel = "Adding…",
  onAdd,
}: AddToCartButtonProps) {
  return (
    <button type="button" className="add-to-cart" disabled={disabled} onClick={onAdd}>
      {disabled ? pendingLabel : "Add to cart"}
    </button>
  );
}
