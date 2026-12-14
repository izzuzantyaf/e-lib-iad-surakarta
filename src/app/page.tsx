import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { redirect } from "next/navigation";
import { createLoader, parseAsInteger, parseAsString } from "nuqs/server";
import { bookKeys, PAGE_SIZE, searchBooks } from "@/data/books";
import { createPublicClient } from "@/lib/supabase/public";
import { HomeCatalog } from "@/components/home-catalog";

const searchParamsLoader = createLoader({
  q: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
});

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { q, page } = await searchParamsLoader(searchParams);
  const filters = { query: q, page, limit: PAGE_SIZE };

  const queryClient = new QueryClient();
  const result = await queryClient.fetchQuery({
    queryKey: bookKeys.search(filters),
    queryFn: () => searchBooks(createPublicClient(), filters),
  });

  // Out-of-range page (stale link, shorter catalog, hand-edited URL): send the
  // user to a page that exists instead of rendering an empty grid.
  if (page < 1 || (result.totalPages > 0 && page > result.totalPages)) {
    const clamped = Math.min(Math.max(1, page), Math.max(1, result.totalPages));
    const target = new URLSearchParams();
    if (q) target.set("q", q);
    if (clamped > 1) target.set("page", String(clamped));
    redirect(target.size > 0 ? `/?${target}` : "/");
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeCatalog />
    </HydrationBoundary>
  );
}
