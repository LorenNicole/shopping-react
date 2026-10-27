"use client";

import { Button, Spinner } from "@fluentui/react-components";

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
    <Button
      type="button"
      appearance="primary"
      className="add-to-cart"
      disabled={disabled}
      icon={disabled ? <Spinner size="tiny" /> : undefined}
      onClick={onAdd}
    >
      {disabled ? pendingLabel : "Add to cart"}
    </Button>
  );
}
