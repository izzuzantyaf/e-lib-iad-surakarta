import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { PdfViewer } from "@/components/pdf-viewer";
import { getBookById } from "@/data/books";
import { createPublicClient } from "@/lib/supabase/public";

type BookPageProps = {
  params: Promise<{ id: string }>;
};

// Deduped between generateMetadata and the page render.
const getBook = cache((id: string) => getBookById(createPublicClient(), id));

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { id } = await params;
  const book = await getBook(id);

  if (!book) return {};

  return {
    title: `${book.title} | Perpustakaan Digital IAD Surakarta`,
    description: `Baca ${book.title} di Perpustakaan Digital Ikatan Adhyaksa Dharmakarini Daerah Surakarta.`,
    openGraph: {
      title: book.title,
      description: `Baca ${book.title} di Perpustakaan Digital IAD Surakarta.`,
      images: [{ url: book.cover_url }],
    },
  };
}

export default async function BookDetailPage({ params }: BookPageProps) {
  const { id } = await params;
  const book = await getBook(id);

  if (!book) {
    return (
      <section className="flex w-full flex-col gap-6">
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Buku tidak ditemukan.
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Detail Buku
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
            {book.title}
          </h1>
        </div>
        <Link
          href="/"
          className="text-xs font-medium text-primary hover:underline md:text-sm"
        >
          &larr; Kembali ke beranda
        </Link>
      </div>

      <p className="text-xs text-muted-foreground">
        Ditambahkan pada:{" "}
        <span className="font-medium text-foreground">
          {new Date(book.created_at).toLocaleDateString("id-ID")}
        </span>
      </p>

      <PdfViewer url={book.url} />
    </section>
  );
}
