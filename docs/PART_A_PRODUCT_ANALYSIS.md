# Part A: Coy Product Exploration & Feature Recommendations

> **Exploration Scope & Verification Notice**  
> This analysis is based on passive, unauthenticated browser exploration of `https://app.getcoy.com` (operated by **Fiquity Technology Pvt Ltd**). No phone number was submitted, no OTP was bypassed, no purchases were made, and no invitations were sent.  
> All authenticated `/app` surfaces—including the post-login crush list, adding a crush, email verification flow, active invite-link redemption, and the Cashfree Extra-slots checkout—remain **pending manual OTP verification** (`GET /api/me` returns HTTP `401` without a session). Verified observations below are strictly separated from hypotheses.

---

## 1. Verified Observations vs. Pending Manual Verification

### Verified Public & Pre-OTP Observations (`app.getcoy.com`)
- **Routing & Auth Gate:** `https://app.getcoy.com/` and `/app` return HTTP `200`, render a brief skeleton screen (`coy.` header, a lavender-tinted card, and three list-item placeholders), call `GET /api/me` (`401`), and redirect client-side to `/login?next=/app`. There is no public marketing homepage on `app.getcoy.com`; `Back` and `Home` links on `/login`, `/terms`, `/privacy`, `/refunds`, and `/stop` loop back to `/login?next=/app`. `/faq` returns HTTP `404`.
- **Visual Identity & Tone:** Pure `#FFFFFF` canvas, deep near-black text/borders, muted gray secondary copy, and a vivid hot-pink/magenta accent on the `.` in `coy.`, the `Send code` CTA pill, and selected country rows. Inputs and buttons use a crisp 1px black border with a solid black offset shadow (tactile/neobrutalist minimalism). Copy is candid and plain-English across both onboarding and legal pages.
- **Value Proposition:** `<meta name="description">`: *"Find out if your crush likes you back. If they don't, nobody ever knows."* Login heading: *"What's your number?"* with subcopy *"We'll text you a code. It's also how your crushes find you."*
- **Phone OTP Onboarding (`/login?next=/app`):**
  - Country selector (`Country: India, +91`) opens a modal where **only India (`+91`)** is available, confirming an India-focused rollout.
  - Phone input (`98765 43210`), expandable `"Have an invite code?"` field (*"From a friend's link or a campus ambassador. It's used only if you're new."*), and an 18+ Terms & Privacy consent checkbox.
- **Core Mechanics Verified via Live `/terms`, `/privacy`, `/refunds`, and `/stop`:**
  - **Double Opt-In Matching:** Users add crushes by phone number or email (plus up to 3 emails and an encrypted Instagram username stored for matching without contacting). Coy sends weekly reminders to added contacts without revealing who added them. On mutual add, both users see the match.
  - **Secret Admirer Notes & Chat:** Users can send 1 anonymous note to an added crush (or reply to one who added them); pre-match messages filter out phone numbers, links, handles, and abusive words, and hide content in push/list previews. Once matched, users chat freely.
  - **Retention & Safety:** Unmatched entries expire after 180 days. Reported chats store an encrypted copy of the last 100 messages for moderation. Block/report is available in Chats. Dedicated `/stop` page lets non-users opt out of messages permanently via OTP.
  - **Monetization:** One-time digital purchase of `"Extra slots"` (GST-inclusive, processed via Cashfree on web or Apple/Google stores; unused slots refundable within 7 days). No subscriptions.

### Journey Status Matrix

| Journey | Status | What Was Verified | What Remains Pending Manual OTP |
| :--- | :--- | :--- | :--- |
| 1. Phone Auth & OTP Login | **Partial** | Country lock (`+91` only), phone input, invite code toggle, 18+ legal consent, `Send code` CTA | OTP SMS delivery, verification latency, error states, post-login redirect |
| 2. Adding a Crush | **Partial (via `/terms`, `/privacy`)** | Phone/email/IG-handle matching model, 180-day expiry, slot-based cap implied by Extra slots | Exact free slot limit, contact-picker UX, search/add friction |
| 3. Email Verification | **Partial (via `/privacy`)** | Up to 3 emails supported as encrypted matching identifiers | Verification UX, campus/domain verification (if any), failure states |
| 4. Invite Link Experience | **Partial (via `/login`)** | Invite code input (`"From a friend's link or a campus ambassador"`) | Referral reward mechanics, deep-link landing copy for invited recipients |
| 5. Extra-Slots & Monetization | **Partial (via `/terms`, `/refunds`)** | One-time Cashfree/IAP purchase, 7-day refund policy on unused slots | Pricing tiers, slot exhaustion trigger, checkout friction |

---

## 2. Product Dimension Analysis

- **Onboarding Friction:** High upfront commitment. Unauthenticated visitors hit an immediate phone-number gate (`/login?next=/app`) with zero interactive preview of how Coy works or how privacy is enforced. Even clicking `Back` or `Home` on legal pages loops back to `/login`.
- **Time to First Meaningful Interaction:** *Hypothesis:* Unless a user arrives with an active crush's phone number/email in mind—or receives an inbound notification—time to first meaningful interaction can be days or weeks (waiting for a weekly reminder cycle or a mutual add).
- **Trust & Privacy:** Strong foundational architecture (keyed hashes for matching, India-hosted servers, DPDP Act 2023 compliance, plain-English policies, 180-day auto-expiry, pre-match PII filtering). However, trust is communicated mostly in `/privacy` and `/terms` rather than surfaced reassuringly at the `/login` gate.
- **User Activation:** Dependent on two triggers: (1) campus ambassador/friend invite codes and (2) having specific contacts to add immediately. Users who don't know their crush's phone number or email face a cold-start dead end.
- **Product Retention:** Weekly reminders to added contacts and 180-day crush persistence create passive retention, while secret admirer notes provide a lightweight pre-match hook.
- **Network Effects:** Strongly localized (campus/city clusters). Because matching requires both parties to be on Coy and to have each other's contact details, density within a college or friend group is critical.
- **User Safety:** Thoughtful guardrails—pre-match filtering of handles/links/phone numbers, 1-message limit until reply, block/report with 100-message encrypted moderation snapshot, and `/stop` opt-out for non-users.
- **Social Discovery:** *Verified gap:* Coy's current model is strictly **known-contact lookup** (phone, email, IG handle). There is no opt-in, privacy-preserving discovery feed for people in the same campus or city whose phone numbers you don't already have.
- **Monetization Friction:** One-time Extra slots align well with episodic, non-subscription usage (unlike predatory dating subscriptions), and 7-day refunds for unused slots build fairness. *Hypothesis:* Paywalling slots too early before a user experiences a match or admirer signal could increase early churn.
- **Potential Unmet User Needs:**
  1. Expressing interest in someone you recognize from your campus/city without having their phone number or email.
  2. Receiving an anonymous Coy notification as a non-user without feeling like it's spam or a prank, before being asked for your phone number.

---

## 3. Feature Recommendations (Exactly Two Core Features)

### Recommendation 1: Scoped Mutual-Only Campus & City Discover Feed

- **Feature Name:** Opt-In Circle Discover (Campus & City Mutual-Only Feed)
- **Problem Statement:** Coy currently requires knowing a crush's exact phone number, email, or Instagram handle. Users who want to express interest in someone from their college, workplace, or city—but don't have their contact info—cannot participate, creating a cold-start barrier and slowing time to first meaningful interaction.
- **Supporting Product Observation:** Verified on `/login?next=/app` (*"We'll text you a code. It's also how your crushes find you"*) and `/terms` / `/privacy` (matching relies strictly on submitted phone numbers, up to 3 emails, and an encrypted IG username). `/login` also explicitly references *"a campus ambassador"*, confirming campus-clustered growth.
- **Proposed Solution:** Add an optional, opt-in **Discover** tab scoped to a user's verified campus or city. Users see one minimal profile card at a time (photo, first name, age, campus/city, short bio, interests) and can `Like` or `Pass`. Matching remains strictly mutual: a `Like` is never revealed unless the other person also `Likes` back.
- **Example User Journey:**
  1. A college student signs up via OTP and verifies their `.edu` / campus email (already supported up to 3 emails in Coy's backend).
  2. They opt into Campus Discover and see peers from the same campus.
  3. They swipe right (`Like`) on someone they recognize from a club. Nothing is sent or revealed to that person.
  4. Two days later, that peer opens Discover, sees the student's card, and swipes right. Both immediately receive a mutual match celebration and unlock Coy's existing chat.
- **Why the Feature Is Required:** Unlocks organic discovery within high-trust local networks (campuses/cities) without forcing users to already possess a crush's phone number, directly complementing Coy's known-contact crush list.
- **Expected Product Impact:** Faster time-to-first-interaction in session 1, higher Day-1 activation for users without pre-loaded contacts, and stronger local network density.
- **Privacy Implications & Mitigations:**
  - *Risk:* Exposure of incoming likes or non-consensual visibility.
  - *Mitigation:* Opt-in only; strict server-side mutual-only matching (zero incoming-like counts, blurred teasers, or admirer lists in Discover); campus/email domain verification to prevent external scraping; rate-limited daily likes to prevent mass-swiping/fishing.
- **Success Metrics:** % of new users completing ≥5 Discover interactions in Day 1; Discover-to-Match conversion rate; Day-7 retention lift for Discover opt-in vs. non-Discover cohorts.
- **Potential Implementation Challenges:** Cold-start density in smaller cities (mitigated by launching campus-by-campus), photo moderation/authenticity, and preventing "like-everyone" fishing (mitigated by daily like caps).

---

### Recommendation 2: Zero-Leakage Invite Preview with Verified Shared-Context Badges

- **Feature Name:** Trust-First Invite Preview & Shared-Context Badges
- **Problem Statement:** When an existing Coy user adds a non-user or shares an invite link, the recipient lands on `/login?next=/app`—a stark phone-number gate with no explanation of how Coy protects their privacy or why they were invited. Combined with weekly automated reminders (which necessitated Coy's dedicated `/stop` opt-out page), recipients may perceive Coy outreach as spam or a prank and abandon before entering their phone number.
- **Supporting Product Observation:** Verified on `app.getcoy.com`: `/` redirects straight to `/login?next=/app` with only two lines of copy (*"What's your number? We'll text you a code. It's also how your crushes find you."*), `/faq` returns `404`, and `/stop` exists specifically so recipients can permanently block Coy messages.
- **Proposed Solution:** When a user invites or adds a crush who isn't registered yet, allow them to attach an optional, system-verified **non-identifying context badge** (e.g., *"From your verified campus"* or *"In your city"*—never name, gender, or specific clues that narrow identity below k-anonymity thresholds). When the recipient opens the invite link, show a lightweight **Zero-Leakage Preview** explaining: (1) *"Someone in your [verified circle] added you,"* (2) *"If you don't add them back, nobody ever knows,"* and (3) one-tap access to `/stop` or phone verification.
- **Example User Journey:**
  1. A user adds a classmate's number and selects the verified campus badge.
  2. The classmate receives a single, clear invite link and opens it.
  3. Before seeing a phone input, they see a clean trust card explaining Coy's mutual-only guarantee, the verified campus badge, and a clear privacy pledge.
  4. Reassured it isn't random spam, they tap `"Continue with Phone"` and complete OTP onboarding.
- **Why the Feature Is Required:** Converts skeptical invite recipients into activated users while respecting consent and reducing `/stop` opt-out rates.
- **Expected Product Impact:** Higher invite-link-to-OTP conversion rate, lower `/stop` opt-out rate, and stronger brand trust at the highest-friction moment of the funnel.
- **Privacy Implications & Mitigations:**
  - *Risk:* Context badges could accidentally deanonymize the sender in very small groups.
  - *Mitigation:* Enforce a minimum cohort size (e.g., ≥200 active users in a campus/city) before allowing a context badge; never allow free-text hints on the pre-auth invite screen; keep sender identity strictly server-side until mutual match.
- **Success Metrics:** Invite-link-to-OTP-start conversion rate; `/stop` opt-out rate per 1,000 invites; recipient Day-1 crush-add completion rate.
- **Potential Implementation Challenges:** Accurate cohort sizing for k-anonymity; preventing abuse of invite links (mitigated by rate-limiting invites per account).

---

## 4. Concise Submission-Ready Summary

> **Coy Product Analysis — Executive Summary (For Assignment Submission)**  
> Passive exploration of `https://app.getcoy.com` (without bypassing the phone OTP gate, where `GET /api/me` returns `401`) confirmed Coy's core positioning: a minimalist, India-focused (`+91`) mutual-interest app built by Fiquity Technology Pvt Ltd where users add crushes by phone, email, or encrypted Instagram handle, with weekly anonymous reminders, 180-day auto-expiry, pre-match PII-filtered secret admirer notes, and one-time Cashfree "Extra slots."  
>  
> Two core structural gaps emerged from the live flow: (1) **Zero known-contact-free discovery**—users who don't already have a crush's phone number or email hit a cold-start wall; and (2) **High pre-OTP trust friction**—all unauthenticated routes loop to a stark `/login` phone gate with no public `/faq` (`404`) and a dedicated `/stop` page for recipients who want to opt out of reminders.  
>  
> **Recommended Features:**  
> 1. **Opt-In Circle Discover:** A scoped, mutual-only Discover feed for verified campus/city circles (one card at a time, zero incoming-like exposure, daily like caps) to unlock Day-1 activation without needing a crush's phone number.  
> 2. **Trust-First Invite Preview & Shared-Context Badges:** A pre-OTP landing preview for invitees showing Coy's mutual-only guarantee and a k-anonymous verified circle badge (e.g., campus/city with ≥200-user minimum cohort) to reduce spam skepticism and improve invite-to-signup conversion.
