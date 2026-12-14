import type { SupabaseClient } from "@supabase/supabase-js";

export type Book = {
  id: string;
  title: string;
  cover_url: string;
  url: string;
  created_at: string;
  updated_at: string;
};

export type BookFilters = {
  query?: string;
  page?: number;
  limit?: number;
};

export type BookSearchResult = {
  books: Book[];
  total: number;
  totalPages: number;
};

export const PAGE_SIZE = 12;

const BOOK_COLUMNS = "id,title,cover_url,url,created_at,updated_at";

/**
 * Shared react-query keys so server prefetch and client hooks hit the same cache entry.
 */
export const bookKeys = {
  search: (filters: BookFilters) => ["books", "search", filters] as const,
};

/**
 * Fetch a single book by ID. Works with either the browser or the server client.
 */
export async function getBookById(
  db: SupabaseClient,
  id: string
): Promise<Book | null> {
  const { data, error } = await db
    .from("books")
    .select(BOOK_COLUMNS)
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching book:", error);
    return null;
  }

  return data;
}

/**
 * Search books with optional query filter and pagination.
 */
export async function searchBooks(
  db: SupabaseClient,
  filters: BookFilters
): Promise<BookSearchResult> {
  const query = filters.query?.toLowerCase().trim() ?? "";
  const page = filters.page ?? 1;
  const limit = filters.limit ?? PAGE_SIZE;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // Build the count query (for total)
  let countQueryBuilder = db.from("books").select("*", {
    count: "exact",
    head: true,
  });

  // Build the data query
  let dataQueryBuilder = db
    .from("books")
    .select(BOOK_COLUMNS)
    .order("created_at", { ascending: false })
    // created_at has many ties; without a unique tiebreaker Postgres can order
    // tied rows differently per query and pages overlap.
    .order("id", { ascending: true })
    .range(from, to);

  if (query) {
    countQueryBuilder = countQueryBuilder.ilike("title", `%${query}%`);
    dataQueryBuilder = dataQueryBuilder.ilike("title", `%${query}%`);
  }

  // Execute both queries in parallel
  const [countResult, dataResult] = await Promise.all([
    countQueryBuilder,
    dataQueryBuilder,
  ]);

  if (countResult.error) {
    console.error("Error counting books:", countResult.error);
    return { books: [], total: 0, totalPages: 0 };
  }

  if (dataResult.error) {
    console.error("Error searching books:", dataResult.error);
    return { books: [], total: 0, totalPages: 0 };
  }

  const total = countResult.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    books: dataResult.data || [],
    total,
    totalPages,
  };
}
