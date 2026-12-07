create table if not exists "email_send_attempts" (
  "user_id" text not null references "user" ("id") on delete cascade,
  "draft_id" text not null,
  "status" text not null check ("status" in ('sending', 'sent', 'failed', 'uncertain')),
  "created_at" timestamptz not null default current_timestamp,
  "updated_at" timestamptz not null default current_timestamp,
  primary key ("user_id", "draft_id")
);
