-- HELPER: answers "is the person making this request an admin?"
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;


-- CATEGORIES
-- Everyone (visitors and logged-in users) can read them
create policy "Anyone can read categories"
  on categories for select
  to anon, authenticated
  using (true);

-- Only admins can add, change or delete
create policy "Admins can add categories"
  on categories for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update categories"
  on categories for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete categories"
  on categories for delete
  to authenticated
  using (public.is_admin());


-- PRODUCTS
-- Visitors only see products that are switched on
create policy "Anyone can read active products"
  on products for select
  to anon, authenticated
  using (is_active = true);

-- Admins can see everything, including hidden products
create policy "Admins can read all products"
  on products for select
  to authenticated
  using (public.is_admin());

create policy "Admins can add products"
  on products for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update products"
  on products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete products"
  on products for delete
  to authenticated
  using (public.is_admin());


-- PROFILES
-- A logged-in user can read only their own row (the site uses this to check admin)
create policy "Users can read their own profile"
  on profiles for select
  to authenticated
  using (id = auth.uid());
-- There is deliberately no insert/update/delete policy here


-- AUTOMATIC PROFILES: every new sign-up gets a profile row, as a normal customer
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();