import BookForm from "@/components/book-form";

export default function CreateBookPage() {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Add a book
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Fill in the details for the new book.
          </p>
        </header>
        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <BookForm />
        </section>
      </div>
    </main>
  );
}
