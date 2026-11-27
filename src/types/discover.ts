export type SwipeDirection = "LIKE" | "PASS";

/**
 * Public profile DTO returned by GET /api/feed.
 * Strictly excludes any incoming-like or relationship metadata.
 */
export interface PublicProfileDTO {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[];
}

export interface FeedResponseDTO {
  profiles: PublicProfileDTO[];
}

export interface SwipeRequestDTO {
  profileId: string;
  direction: SwipeDirection;
}

export interface MatchCelebrationProfileDTO {
  id: string;
  name: string;
  photoUrl: string;
}

export interface NewMatchDTO {
  id: string;
  profile: MatchCelebrationProfileDTO;
  matchedAt: string;
}

export interface SwipeResponseDTO {
  success: true;
  createdMatch: boolean;
  alreadyProcessed?: boolean;
  match?: NewMatchDTO;
}

export interface MatchProfileDTO {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  city: string;
  college: string | null;
  interests: string[];
}

export interface MatchItemDTO {
  id: string;
  profile: MatchProfileDTO;
  matchedAt: string;
}

export interface MatchesResponseDTO {
  matches: MatchItemDTO[];
}
