import { getDiscoverFeed } from "@/server/services/feed.service";
import { jsonError, jsonPrivate } from "@/server/http/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const feed = await getDiscoverFeed();
    return jsonPrivate(feed, 200);
  } catch {
    return jsonError(500, "FEED_FETCH_FAILED", "Unable to load discovery profiles right now.");
  }
}
