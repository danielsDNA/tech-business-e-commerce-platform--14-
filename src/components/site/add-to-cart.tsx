"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { cn } from "@/lib/utils";

type ProductPayload = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  sku: string;
  stock: number;
};

export function AddToCartButton({
  product,
  quantity = 1,
  compact = false,
  className,
  label,
}: {
  product: ProductPayload;
  quantity?: number;
  compact?: boolean;
  className?: string;
  label?: string;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  const onClick = () => {
    if (soldOut) return;
    add(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={soldOut}
      aria-label={`Add ${product.name} to cart`}
      className={cn(
        compact
          ? "pc-action pc-action--cart"
          : "cta-red w-full",
        className,
      )}
    >
      {added ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
      <span>{added ? "Added" : soldOut ? "Out of stock" : label ?? "Add to cart"}</span>
    </button>
  );
}

export function QuantityPicker({ product }: { product: ProductPayload }) {
  const [quantity, setQuantity] = useState(1);
  const max = Math.max(1, product.stock);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex w-fit items-center rounded-full border border-line">
        <button
          type="button"
          aria-label="Decrease quantity"
          className="grid h-10 w-10 place-items-center text-muted transition-colors hover:text-ink"
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
        >
          <Minus className="h-4 w-4" />
        </button>
        <input
          type="number"
          value={quantity}
          min={1}
          max={max}
          onChange={(event) => setQuantity(Math.min(max, Math.max(1, Number(event.target.value) || 1)))}
          aria-label="Quantity"
          className="w-12 bg-transparent text-center text-sm outline-none"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          className="grid h-10 w-10 place-items-center text-muted transition-colors hover:text-ink"
          onClick={() => setQuantity((value) => Math.min(max, value + 1))}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <AddToCartButton product={product} quantity={quantity} className="sm:w-auto sm:px-6" />
    </div>
  );
}
