export type Book = {
  id: number;
  bookname: string;
  bookdescription: string;
};

export type BookInput = {
  bookname: string;
  bookdescription: string;
};

export class UnauthorizedError extends Error {
  constructor(message = "Your session has expired. Please sign in again.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

const API_URL = "/api/books";

async function request<T>(
  path: string,
  token: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    throw new UnauthorizedError();
  }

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

export function listBooks(token: string): Promise<Book[]> {
  return request<Book[]>("", token);
}

export function getBook(id: number, token: string): Promise<Book> {
  return request<Book>(`/${id}`, token);
}

export function createBook(input: BookInput, token: string): Promise<Book> {
  return request<Book>("", token, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBook(
  id: number,
  input: Partial<BookInput>,
  token: string,
): Promise<Book> {
  return request<Book>(`/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteBook(id: number, token: string): Promise<void> {
  return request<void>(`/${id}`, token, { method: "DELETE" });
}
