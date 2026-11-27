import { z } from "zod";

export const swipeRequestSchema = z
  .object({
    profileId: z
      .string({ required_error: "profileId is required" })
      .trim()
      .min(1, "profileId must not be empty")
      .max(128, "profileId is too long"),
    direction: z.enum(["LIKE", "PASS"], {
      required_error: "direction is required",
      invalid_type_error: "direction must be LIKE or PASS",
    }),
  })
  .strict();

export type ValidatedSwipeRequest = z.infer<typeof swipeRequestSchema>;
