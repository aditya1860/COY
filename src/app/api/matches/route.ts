import { getMatchesForUser } from "@/server/services/match.service";
import { jsonError, jsonPrivate } from "@/server/http/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getMatchesForUser();
    return jsonPrivate(data, 200);
  } catch {
    return jsonError(500, "MATCHES_FETCH_FAILED", "Unable to load matches right now.");
  }
}
