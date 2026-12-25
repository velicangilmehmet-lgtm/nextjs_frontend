import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { backendUrl } from "@/lib/backend";
import type { Book } from "@/lib/books";
import BookForm from "@/components/book-form";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditBookPage({ params }: Props) {
  const session = await auth();
  const token = session?.accessToken;
  if (!token) redirect("/login");

  const { id } = await params;
  const bookId = parseInt(id, 10);

  let book: Book;
  try {
    const response = await fetch(`${backendUrl}/books/${bookId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!response.ok) redirect("/");
    book = await response.json();
  } catch {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Edit book #{book.id}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Update the details.
          </p>
        </header>
        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <BookForm book={book} />
        </section>
      </div>
    </main>
  );
}
