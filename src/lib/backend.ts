export const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3000";

export type BackendUser = {
  id: string;
  username: string;
};

export type BackendAuthResponse = {
  access_token: string;
  token_type: "Bearer";
  user: BackendUser;
};

export async function extractErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.message === "string") {
      return body.message;
    }
    if (Array.isArray(body?.message)) {
      const messages = body.message
        .map((item: { message?: string } | string) =>
          typeof item === "string" ? item : item.message,
        )
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join(", ");
      }
    }
    if (Array.isArray(body?.issues)) {
      const messages = body.issues
        .map((issue: { message?: string }) => issue.message)
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join(", ");
      }
    }
  } catch {
    return fallback;
  }
  return fallback;
}
