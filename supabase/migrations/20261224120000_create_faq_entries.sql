-- Sahaay demo: FAQ entries table with public read-only access to published rows.
-- All data below is fictional. Safe to run more than once.

-- 1. The table
create table if not exists public.faq_entries (
  id           bigint generated always as identity primary key,
  question     text        not null unique check (char_length(question) between 1 and 300),
  answer       text        not null check (char_length(answer) between 1 and 2000),
  is_published boolean     not null default false,
  created_at   timestamptz not null default now()
);

-- 2. Turn on Row Level Security: with no matching policy, every row is hidden
alter table public.faq_entries enable row level security;

-- 3. Public visitors (anon) and signed-in users may only read; never write
revoke all on table public.faq_entries from anon, authenticated;
grant select on table public.faq_entries to anon, authenticated;

-- 4. The only policy: read rows that are published
drop policy if exists "Public can read published FAQs" on public.faq_entries;
create policy "Public can read published FAQs"
  on public.faq_entries
  for select
  to anon, authenticated
  using (is_published = true);

-- 5. Three fictional FAQ rows (skipped if they already exist)
insert into public.faq_entries (question, answer, is_published) values
  ('Where is my order?',
   'Demo order SH-1024 left our Pune warehouse yesterday and should arrive in 2 to 3 days. You can track it from My Orders.',
   true),
  ('How do I change my delivery address?',
   'You can change the address until the order is packed. Open My Orders, choose the order and tap Edit address.',
   true),
  ('How do I get a refund?',
   'Refunds go back to the original payment method within 5 to 7 working days after we receive the returned item.',
   true)
on conflict (question) do nothing;
