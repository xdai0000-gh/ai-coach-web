# ADR-003: Authentication — Clerk

**Date:** 2026-07-01
**Status:** Accepted
**Deciders:** Founder + Claude Code + ChatGPT (Product Architect)

---

## Context

This is a multi-user product. Authentication is required from day one.
The founder is not an OAuth specialist and should not spend time on auth infrastructure.

## Decision

Use **Clerk** for authentication.

Clerk handles:
- Email/password sign up and sign in
- Google OAuth
- Session management
- User management UI
- Webhook for user creation events

Our app stores only:
- `clerkId` (reference to Clerk user)
- `email` and `name` (mirrored for use in AI prompts without Clerk API calls)

## Rationale

- **Speed**: 5-minute setup vs days of custom auth
- **Security**: Clerk handles token security, session rotation, MFA
- **Free tier**: Generous enough for MVP (10,000 MAU)
- **Swappable**: If we outgrow Clerk, we can migrate — the `clerkId` field is just a reference

## Consequences

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` required in env
- All protected routes use `auth()` from `@clerk/nextjs/server`
- Onboarding creates a User + DigitalTwin document after Clerk sign-up

## Alternatives Considered

- **NextAuth.js**: More control, but requires significant setup and maintenance
- **Custom JWT**: Not appropriate — security risk and time sink for MVP
- **No auth (single user)**: Product is designed for multiple users from day one
