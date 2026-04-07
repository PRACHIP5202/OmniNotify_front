import { forwardToBackend, toJsonResponse } from "@/lib/backend";

export async function POST(request: Request): Promise<Response> {
  const payload = await request.text();

  const backendResponse = await forwardToBackend("/notify", {
    method: "POST",
    body: payload,
  });

  return toJsonResponse(backendResponse);
}
