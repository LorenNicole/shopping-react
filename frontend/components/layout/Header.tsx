"use client";

import Link from "next/link";
import { selectCartCount } from "@/features/cart/cartSlice";
import { useAppSelector } from "@/lib/hooks";

export function Header() {
  const itemCount = useAppSelector(selectCartCount);

  return (
    <header className="site-header">
      <Link href="/" className="site-title">
        Custom Product Builder
      </Link>
      <nav aria-label="Main">
        <Link href="/" className="site-nav-link">
          Product
        </Link>
        <Link href="/cart" className="site-nav-link">
          Cart ({itemCount})
        </Link>
      </nav>
    </header>
  );
}
