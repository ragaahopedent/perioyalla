-- PerioYalla Clinic: one database per clinic (one Supabase project per clinic).
-- Run once in a NEW project. Made-up patients only until legal and security checks are done.
-- Sign-in: Supabase Auth email one-time code. Access: the email must be in public.members.

create table public.clinic (
  id int primary key default 1 check (id = 1),           -- one row only
  name text not null,
  created_at timestamptz not null default now()
);

create table public.members (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('owner','dentist','assistant')),
  display_name text,
  added_at timestamptz not null default now()
);

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null check (length(patient_name) between 1 and 120),
  data jsonb not null,                                    -- the chart, same shape as the app file
  created_by text not null,
  updated_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who text not null,
  act text not null,                                      -- open, save, delete, member_add, member_remove
  case_id uuid,
  note text
);

-- Who is the caller? Email comes from the signed token, not from the request body.
create function public.me_email() returns text language sql stable as
$$ select lower(coalesce(auth.jwt()->>'email','')) $$;

create function public.me_role() returns text language sql stable security definer set search_path = public as
$$ select role from public.members where email = public.me_email() $$;

alter table public.clinic  enable row level security;
alter table public.members enable row level security;
alter table public.cases   enable row level security;
alter table public.audit   enable row level security;

create policy clinic_read  on public.clinic  for select to authenticated using (public.me_role() is not null);
create policy clinic_write on public.clinic  for update to authenticated using (public.me_role()='owner') with check (public.me_role()='owner');

create policy members_read  on public.members for select to authenticated using (public.me_role() is not null);
create policy members_add   on public.members for insert to authenticated with check (public.me_role()='owner');
create policy members_upd   on public.members for update to authenticated using (public.me_role()='owner') with check (public.me_role()='owner');
create policy members_del   on public.members for delete to authenticated using (public.me_role()='owner' and email <> public.me_email());

-- Assistants may read and save charts, not delete. Dentists and owners may delete.
create policy cases_read  on public.cases for select to authenticated using (public.me_role() is not null);
create policy cases_add   on public.cases for insert to authenticated with check (public.me_role() is not null and created_by = public.me_email() and updated_by = public.me_email());
create policy cases_upd   on public.cases for update to authenticated using (public.me_role() is not null) with check (public.me_role() is not null and updated_by = public.me_email());
create policy cases_del   on public.cases for delete to authenticated using (public.me_role() in ('owner','dentist'));

-- Audit: owner reads. Nobody edits or deletes rows. Writes come from triggers and log_open().
create policy audit_read on public.audit for select to authenticated using (public.me_role()='owner');

create function public.audit_cases() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into audit(who,act,case_id,note) values (public.me_email(),'delete',old.id,old.patient_name);
    return old;
  end if;
  new.updated_at := now();
  insert into audit(who,act,case_id,note) values (public.me_email(),'save',new.id,new.patient_name);
  return new;
end $$;
create trigger cases_audit before insert or update or delete on public.cases
  for each row execute function public.audit_cases();

create function public.audit_members() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then insert into audit(who,act,note) values (public.me_email(),'member_remove',old.email); return old; end if;
  insert into audit(who,act,note) values (public.me_email(),'member_add',new.email||' as '||new.role); return new;
end $$;
create trigger members_audit before insert or update or delete on public.members
  for each row execute function public.audit_members();

-- The app calls this when a case is opened (reads cannot fire triggers).
create function public.log_open(p_case uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if public.me_role() is null then raise exception 'no access'; end if;
  insert into audit(who,act,case_id) values (public.me_email(),'open',p_case);
end $$;

revoke all on function public.log_open(uuid) from public, anon;
grant execute on function public.log_open(uuid) to authenticated;
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on public.clinic, public.members, public.cases to authenticated;
grant select on public.audit to authenticated;

-- First owner: run this once by hand in the SQL editor (replace the email and clinic name):
-- insert into public.clinic(name) values ('Clinic name');
-- insert into public.members(email, role, display_name) values ('owner@example.com','owner','Owner');
