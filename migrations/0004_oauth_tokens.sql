-- OAuth tokens for third-party integrations (currently: Google Calendar,
-- read-only). Migration 0005 adds per-account ownership.
create table if not exists "oauth_tokens" (
  "provider" text primary key,
  "access_token" text not null,
  "refresh_token" text not null,
  "expires_at" timestamptz not null,
  "connected_at" timestamptz not null default current_timestamp
);
