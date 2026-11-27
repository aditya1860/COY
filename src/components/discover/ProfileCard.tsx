"use client";

import { GraduationCap, MapPin } from "lucide-react";
import { ProfileImage } from "@/components/ui/ProfileImage";
import type { PublicProfileDTO } from "@/types/discover";

interface ProfileCardProps {
  profile: PublicProfileDTO;
  priority?: boolean;
}

export function ProfileCard({ profile, priority = false }: ProfileCardProps) {
  const locationLabel = profile.college
    ? `${profile.college} · ${profile.city}`
    : profile.city;

  return (
    <article
      aria-label={`${profile.name}, ${profile.age}`}
      className="flex w-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card-elevated"
    >
      <div className="relative h-56 w-full shrink-0 overflow-hidden bg-surface-subtle sm:h-72">
        <ProfileImage
          src={profile.photoUrl}
          alt={`${profile.name}'s profile photo`}
          priority={priority}
          className="h-full w-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {profile.name}{" "}
              <span className="font-medium text-ink-muted">{profile.age}</span>
            </h2>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink-muted sm:text-sm">
            {profile.college ? (
              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            ) : (
              <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            )}
            <span className="truncate">{locationLabel}</span>
          </p>
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-ink/90">
          {profile.bio}
        </p>

        {profile.interests.length > 0 && (
          <ul
            aria-label="Interests"
            className="flex flex-wrap gap-1.5 pt-0.5"
          >
            {profile.interests.slice(0, 4).map((interest) => (
              <li
                key={interest}
                className="rounded-pill border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink-muted"
              >
                {interest}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
