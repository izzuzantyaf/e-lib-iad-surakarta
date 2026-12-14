"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/** sessionStorage key holding the last catalog URL the user saw in this tab. */
export const CATALOG_HREF_KEY = "catalogHref";

export function BackLink() {
  const router = useRouter();

  return (
    <Link
      href="/"
      className="text-xs font-medium text-primary hover:underline md:text-sm"
      onClick={(e) => {
        const stored = sessionStorage.getItem(CATALOG_HREF_KEY);
        // No stored catalog (direct visit, new tab): let the link go to "/".
        if (!stored) return;

        e.preventDefault();
        router.push(stored);
      }}
    >
      &larr; Kembali ke beranda
    </Link>
  );
}
