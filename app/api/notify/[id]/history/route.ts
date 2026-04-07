import { forwardToBackend, toJsonResponse } from "@/lib/backend";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, context: Params): Promise<Response> {
  const { id } = await context.params;
  const backendResponse = await forwardToBackend(`/notify/${id}/history`, {
    method: "GET",
  });

  return toJsonResponse(backendResponse);
}
