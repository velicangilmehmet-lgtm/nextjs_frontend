"use client";

import { useCallback, useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  UnauthorizedError,
  createBook,
  deleteBook,
  listBooks,
  updateBook,
  type Book,
} from "@/lib/books";

const emptyForm = { bookname: "", bookdescription: "" };

export default function BooksCrud() {
  const { data: session, status } = useSession();
  const token = session?.accessToken ?? null;

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleError = useCallback((err: unknown, fallback: string) => {
    if (err instanceof UnauthorizedError) {
      void signOut({ redirectTo: "/login" });
      return;
    }
    setError(err instanceof Error ? err.message : fallback);
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      void signOut({ redirectTo: "/login" });
    }
  }, [status]);

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;
    listBooks(token)
      .then((data) => {
        if (!cancelled) setBooks(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) handleError(err, "Failed to load books");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, handleError]);

  async function loadBooks() {
    if (!token) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setBooks(await listBooks(token));
    } catch (err) {
      handleError(err, "Failed to load books");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (editingId === null) {
        const created = await createBook(form, token);
        setBooks((prev) => [...prev, created]);
      } else {
        const updated = await updateBook(editingId, form, token);
        setBooks((prev) =>
          prev.map((book) => (book.id === updated.id ? updated : book)),
        );
      }
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      handleError(err, "Failed to save book");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(book: Book) {
    setEditingId(book.id);
    setForm({
      bookname: book.bookname,
      bookdescription: book.bookdescription,
    });
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  }

  async function handleDelete(id: number) {
    if (!token) {
      return;
    }
    setDeletingId(id);
    setError(null);
    try {
      await deleteBook(id, token);
      setBooks((prev) => prev.filter((book) => book.id !== id));
      if (editingId === id) {
        cancelEdit();
      }
    } catch (err) {
      handleError(err, "Failed to delete book");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Books
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Create, read, update and delete books stored in the NestJS backend.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {session?.user?.username || session?.user?.name}
          </span>
          <button
            type="button"
            onClick={() => void signOut({ redirectTo: "/login" })}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="mb-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-medium text-zinc-900 dark:text-zinc-50">
          {editingId === null ? "Add a book" : `Edit book #${editingId}`}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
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
              {submitting
                ? "Saving..."
                : editingId === null
                  ? "Create book"
                  : "Save changes"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={submitting}
                className="inline-flex items-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            All books{" "}
            {!loading && (
              <span className="text-sm font-normal text-zinc-500">
                ({books.length})
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={() => void loadBooks()}
            disabled={loading}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading && books.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
            Loading books...
          </p>
        ) : books.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
            No books yet. Add your first book above.
          </p>
        ) : (
          <ul className="space-y-3">
            {books.map((book) => (
              <li
                key={book.id}
                className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        #{book.id}
                      </span>
                      <h3 className="truncate font-medium text-zinc-900 dark:text-zinc-50">
                        {book.bookname}
                      </h3>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-400">
                      {book.bookdescription}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {confirmDeleteId === book.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDelete(book.id)}
                          disabled={deletingId === book.id}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                          {deletingId === book.id
                            ? "Deleting..."
                            : "Confirm delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === book.id}
                          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(book)}
                          disabled={deletingId === book.id}
                          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(book.id)}
                          disabled={deletingId === book.id}
                          className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
