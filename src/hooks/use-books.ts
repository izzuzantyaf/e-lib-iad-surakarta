import { useQuery } from "@tanstack/react-query";
import { bookKeys, searchBooks, type BookFilters } from "@/data/books";
import { createClient } from "@/lib/supabase/client";

/**
 * Hook to search books with filters. Seeded by the server prefetch when the
 * query key matches, so the first render reads from the react-query cache.
 */
export function useSearchBooks(filters: BookFilters) {
  return useQuery({
    queryKey: bookKeys.search(filters),
    queryFn: () => searchBooks(createClient(), filters),
  });
}
