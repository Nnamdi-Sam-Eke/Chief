-- Move personal data and integrations onto authenticated accounts.
-- Existing Chief data stays unowned until the first authenticated load claims
-- the legacy world row and its associated integrations together.
alter table "companion_world"
  add column if not exists "user_id" text references "user" ("id") on delete cascade;

create unique index if not exists "companion_world_user_id_idx"
  on "companion_world" ("user_id")
  where "user_id" is not null;

alter table "push_subscriptions"
  add column if not exists "user_id" text references "user" ("id") on delete cascade;

alter table "oauth_tokens"
  drop constraint if exists "oauth_tokens_pkey";

alter table "oauth_tokens"
  add column if not exists "user_id" text references "user" ("id") on delete cascade;

create unique index if not exists "oauth_tokens_user_provider_idx"
  on "oauth_tokens" ("user_id", "provider")
  where "user_id" is not null;
