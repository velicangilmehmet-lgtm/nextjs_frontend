"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  createBook,
  updateBook,
  UnauthorizedError,
  type Book,
} from "@/lib/books";

type BookFormProps = {
  book?: Book;
};

export default function BookForm({ book }: BookFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const token = session?.accessToken ?? null;
  const isEdit = !!book;

  const [form, setForm] = useState({
    bookname: book?.bookname ?? "",
    bookdescription: book?.bookdescription ?? "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleError(err: unknown, fallback: string) {
    if (err instanceof UnauthorizedError) {
      void signOut({ redirectTo: "/login" });
      return;
    }
    setError(err instanceof Error ? err.message : fallback);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      if (isEdit && book) {
        await updateBook(book.id, form, token);
      } else {
        await createBook(form, token);
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      handleError(err, "Failed to save book");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </div>
      )}
      <div>
        <label
          htmlFor="bookname"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Title
        </label>
        <input
          id="bookname"
          type="text"
          required
          maxLength={255}
          value={form.bookname}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, bookname: e.target.value }))
          }
          placeholder="e.g. Clean Code"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-800"
        />
      </div>
      <div>
        <label
          htmlFor="bookdescription"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Description
        </label>
        <textarea
          id="bookdescription"
          required
          rows={3}
          value={form.bookdescription}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              bookdescription: e.target.value,
            }))
          }
          placeholder="Short description of the book"
          className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-800"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Create book"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          disabled={submitting}
          className="inline-flex items-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
