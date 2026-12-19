import { NextResponse, type NextRequest } from "next/server";
import { backendUrl, extractErrorMessage } from "@/lib/backend";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 },
    );
  }

  const { username, password } = (body ?? {}) as {
    username?: unknown;
    password?: unknown;
  };

  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { message: "Username and password are required" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${backendUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), password }),
      cache: "no-store",
    });

    if (!response.ok) {
      const message = await extractErrorMessage(
        response,
        "Registration failed",
      );
      return NextResponse.json({ message }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ user: data.user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: "Authentication service is unavailable" },
      { status: 502 },
    );
  }
}
