import type {
  FeedResponseDTO,
  MatchesResponseDTO,
  SwipeDirection,
  SwipeResponseDTO,
} from "@/types/discover";

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  try {
    const data = (await response.json()) as { error?: string; code?: string };
    return new ApiClientError(
      response.status,
      data.code ?? "REQUEST_FAILED",
      data.error ?? "Something went wrong. Please try again."
    );
  } catch {
    return new ApiClientError(
      response.status,
      "REQUEST_FAILED",
      "Something went wrong. Please try again."
    );
  }
}

export async function fetchDiscoverFeed(): Promise<FeedResponseDTO> {
  const response = await fetch("/api/feed", {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return (await response.json()) as FeedResponseDTO;
}

export async function submitSwipe(
  profileId: string,
  direction: SwipeDirection
): Promise<SwipeResponseDTO> {
  const response = await fetch("/api/swipe", {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ profileId, direction }),
  });
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return (await response.json()) as SwipeResponseDTO;
}

export async function fetchMatches(): Promise<MatchesResponseDTO> {
  const response = await fetch("/api/matches", {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return (await response.json()) as MatchesResponseDTO;
}
