import { swipeRequestSchema } from "@/server/validators/swipe.validator";
import { processSwipe, SwipeServiceError } from "@/server/services/swipe.service";
import { isSameOriginMutation, jsonError, jsonPrivate } from "@/server/http/api-response";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return jsonError(403, "FORBIDDEN_ORIGIN", "Cross-origin swipe requests are not allowed.");
  }

  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return jsonError(413, "PAYLOAD_TOO_LARGE", "Request payload is too large.");
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      return jsonError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }

    const validation = swipeRequestSchema.safeParse(parsedJson);
    if (!validation.success) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        validation.error.issues[0]?.message ?? "Invalid swipe request."
      );
    }

    const result = await processSwipe(validation.data);
    return jsonPrivate(result, result.createdMatch ? 201 : 200);
  } catch (error) {
    if (error instanceof SwipeServiceError) {
      return jsonError(error.statusCode, error.code, error.message);
    }
    return jsonError(500, "SWIPE_FAILED", "Unable to process swipe right now.");
  }
}
