export type Book = {
  id: number;
  bookname: string;
  bookdescription: string;
};

export type BookInput = {
  bookname: string;
  bookdescription: string;
};

const API_URL = "/api/books";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (typeof body?.message === "string") {
        message = body.message;
      } else if (Array.isArray(body?.message)) {
        message = body.message
          .map((item: { message?: string } | string) =>
            typeof item === "string" ? item : item.message,
          )
          .filter(Boolean)
          .join(", ");
      } else if (Array.isArray(body?.issues)) {
        message = body.issues
          .map((issue: { message?: string }) => issue.message)
          .filter(Boolean)
          .join(", ");
      }
    } catch {
      message = `Request failed with status ${response.status}`;
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function listBooks(): Promise<Book[]> {
  return request<Book[]>("", { cache: "no-store" });
}

export function getBook(id: number): Promise<Book> {
  return request<Book>(`/${id}`, { cache: "no-store" });
}

export function createBook(input: BookInput): Promise<Book> {
  return request<Book>("", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBook(id: number, input: Partial<BookInput>): Promise<Book> {
  return request<Book>(`/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteBook(id: number): Promise<void> {
  return request<void>(`/${id}`, { method: "DELETE" });
}
