import { useQuery } from "@tanstack/react-query";
import {
  getBookById,
  searchBooks,
  type BookFilters,
} from "@/data/books";

/**
 * Hook to fetch a single book by ID
 */
export function useBook(id: string | undefined) {
  return useQuery({
    queryKey: ["books", id],
    queryFn: () => getBookById(id!),
    enabled: !!id,
  });
}

/**
 * Hook to search books with filters
 */
export function useSearchBooks(filters: BookFilters) {
  return useQuery({
    queryKey: ["books", "search", filters],
    queryFn: () => searchBooks(filters),
  });
}

