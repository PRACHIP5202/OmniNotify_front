import { forwardToBackend, toJsonResponse } from "@/lib/backend";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(_: Request, context: Params): Promise<Response> {
  const { id } = await context.params;
  const backendResponse = await forwardToBackend(`/notify/${id}/resend`, {
    method: "POST",
  });

  return toJsonResponse(backendResponse);
}
