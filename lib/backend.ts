const DEFAULT_BACKEND_BASE_URL = "http://localhost:8080";

export function getBackendBaseUrl(): string {
  const configured = process.env.NOTIFY_API_BASE_URL?.trim();
  return configured || DEFAULT_BACKEND_BASE_URL;
}

export async function forwardToBackend(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const url = `${getBackendBaseUrl()}${path}`;

  return fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
}

export async function toJsonResponse(response: Response): Promise<Response> {
  const text = await response.text();

  let body: unknown = { message: text };
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { message: text };
    }
  }

  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && "message" in body
        ? String((body as { message: string }).message)
        : `Backend error (${response.status})`;

    return Response.json({ error: message }, { status: response.status });
  }

  return Response.json(body, { status: response.status });
}
