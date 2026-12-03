create table public.survey_responses (
  id bigint generated always as identity primary key,

  survey_type text not null
    check (survey_type in ('self-service', 'table-service')),

  language text not null
    check (language in ('en', 'es')),

  answers jsonb not null,

  restaurant_name text,

  comments text,

  created_at timestamptz not null default now()
);

create index survey_responses_type_idx
on public.survey_responses (survey_type);

create index survey_responses_created_idx
on public.survey_responses (created_at desc);

alter table public.survey_responses
enable row level security;
