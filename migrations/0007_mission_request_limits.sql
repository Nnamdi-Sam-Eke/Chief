create table if not exists "mission_request_limits" (
  "user_id" text primary key references "user" ("id") on delete cascade,
  "window_started_at" timestamptz not null default current_timestamp,
  "request_count" integer not null default 0
    check ("request_count" between 0 and 20),
  "updated_at" timestamptz not null default current_timestamp
);
