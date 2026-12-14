create type public.app_role as enum ('admin');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.handle_first_admin()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_first_admin after insert on auth.users for each row execute function public.handle_first_admin();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  section text not null default 'actualites',
  position int not null default 0
);
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  image_url text,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft',
  featured boolean not null default false,
  views int not null default 0,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index articles_category_idx on public.articles(category_id);
create index articles_status_pub_idx on public.articles(status, published_at desc);
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  youtube_url text not null,
  category text not null default 'Reportages',
  duration text not null default '',
  views int not null default 0,
  created_at timestamptz not null default now()
);
create table public.emissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  schedule text not null default '',
  presenter text not null default '',
  description text not null default '',
  image_url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create table public.messages_contact (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  contact text not null check (char_length(contact) between 3 and 255),
  message text not null check (char_length(message) between 1 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.site_content (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

grant select on public.categories, public.articles, public.videos, public.emissions, public.site_content to anon, authenticated;
grant insert, update, delete on public.categories, public.articles, public.videos, public.emissions, public.site_content to authenticated;
grant insert on public.messages_contact to anon, authenticated;
grant select, update, delete on public.messages_contact to authenticated;
grant all on public.categories, public.articles, public.videos, public.emissions, public.site_content, public.messages_contact to service_role;

alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.videos enable row level security;
alter table public.emissions enable row level security;
alter table public.messages_contact enable row level security;
alter table public.site_content enable row level security;

create policy "Public read" on public.categories for select to anon using (true);
create policy "Auth read" on public.categories for select to authenticated using (true);
create policy "Admin insert" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin delete" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Public read published" on public.articles for select to anon using (status = 'published');
create policy "Auth read" on public.articles for select to authenticated using (status = 'published' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin insert" on public.articles for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update" on public.articles for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin delete" on public.articles for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Public read" on public.videos for select to anon using (true);
create policy "Auth read" on public.videos for select to authenticated using (true);
create policy "Admin insert" on public.videos for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update" on public.videos for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin delete" on public.videos for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Public read" on public.emissions for select to anon using (true);
create policy "Auth read" on public.emissions for select to authenticated using (true);
create policy "Admin insert" on public.emissions for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update" on public.emissions for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin delete" on public.emissions for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Public read" on public.site_content for select to anon using (true);
create policy "Auth read" on public.site_content for select to authenticated using (true);
create policy "Admin insert" on public.site_content for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update" on public.site_content for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin delete" on public.site_content for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can send" on public.messages_contact for insert to anon, authenticated with check (is_read = false);
create policy "Admin read" on public.messages_contact for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin update" on public.messages_contact for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin delete" on public.messages_contact for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.increment_article_views(_id uuid)
returns void language sql security definer set search_path = public
as $$ update public.articles set views = views + 1 where id = _id and status = 'published' $$;
grant execute on function public.increment_article_views(uuid) to anon, authenticated;

insert into public.categories (id, name, slug, section, position) values
 ('10000000-0000-0000-0000-000000000001','Kongo Central','kongo-central','actualites',1),
 ('10000000-0000-0000-0000-000000000002','National','national','actualites',2),
 ('10000000-0000-0000-0000-000000000003','International','international','actualites',3),
 ('10000000-0000-0000-0000-000000000004','Sport','sport','actualites',4),
 ('10000000-0000-0000-0000-000000000005','Musique','musique','culture',5),
 ('10000000-0000-0000-0000-000000000006','Artistes','artistes','culture',6),
 ('10000000-0000-0000-0000-000000000007','Événements','evenements','culture',7),
 ('10000000-0000-0000-0000-000000000008','Culture','culture','culture',8);

insert into public.articles (title, slug, excerpt, content, image_url, category_id, status, featured, views, published_at) values
 ('Matadi : le port relance ses activités avec de nouveaux équipements','matadi-port-nouveaux-equipements','Le port de Matadi accueille de nouvelles grues pour accélérer le traitement des navires et soutenir l''économie du Kongo Central.','Le port de Matadi, principal port maritime de la RDC, vient de recevoir de nouveaux équipements de manutention.

Selon la direction, ces investissements doivent réduire le temps d''attente des navires et améliorer la compétitivité de la province.

Les opérateurs économiques saluent une avancée attendue depuis plusieurs années, tandis que les syndicats demandent des formations pour les dockers.','/images/matadi.jpg','10000000-0000-0000-0000-000000000001','published',true,1240, now() - interval '2 hours'),
 ('Marché central de Matadi : les prix des denrées sous surveillance','marche-matadi-prix-denrees','Les autorités provinciales annoncent des contrôles pour stabiliser les prix des produits de première nécessité.','Face à la hausse des prix, la mairie de Matadi a lancé une série de contrôles au marché central.

Les commerçants expliquent la situation par le coût du transport. Les ménages, eux, réclament des mesures rapides.','/images/market.jpg','10000000-0000-0000-0000-000000000001','published',false,860, now() - interval '5 hours'),
 ('Inga : nouvelles annonces pour l''électricité du Kongo Central','inga-electricite-kongo-central','Le gouvernement présente un calendrier de travaux pour améliorer la desserte électrique de la province.','Le site d''Inga reste au cœur des enjeux énergétiques du pays.

Le gouvernement a présenté un calendrier de travaux destiné à améliorer la desserte des villes du Kongo Central, dont Matadi et Boma.','/images/river.jpg','10000000-0000-0000-0000-000000000002','published',false,540, now() - interval '1 day'),
 ('Linafoot : victoire éclatante d''un club du Kongo Central','linafoot-victoire-kongo-central','Devant un public enthousiaste, l''équipe locale s''impose et remonte au classement.','Le stade était plein pour ce match décisif.

Grâce à deux buts en seconde période, l''équipe du Kongo Central s''impose et relance sa saison.','/images/football.jpg','10000000-0000-0000-0000-000000000004','published',false,980, now() - interval '1 day 3 hours'),
 ('Diplomatie : la RDC renforce sa coopération régionale','rdc-cooperation-regionale','Kinshasa signe plusieurs accords économiques avec ses voisins d''Afrique centrale.','Plusieurs accords ont été signés cette semaine pour faciliter les échanges commerciaux en Afrique centrale.

Le corridor Matadi–Kinshasa est cité comme une priorité.','/images/studio.jpg','10000000-0000-0000-0000-000000000003','published',false,410, now() - interval '2 days'),
 ('Rumba congolaise : un concert géant prévu à Matadi','concert-rumba-matadi','Des artistes de renom sont attendus pour célébrer la rumba, patrimoine mondial de l''UNESCO.','La ville de Matadi accueillera un grand concert de rumba congolaise le mois prochain.

Plusieurs artistes nationaux ont déjà confirmé leur présence.','/images/music.jpg','10000000-0000-0000-0000-000000000005','published',false,1520, now() - interval '3 hours'),
 ('Festival des cultures Kongo : danses et tambours à l''honneur','festival-cultures-kongo','Le festival met en lumière les traditions du Kongo Central avec des troupes venues de toute la province.','Pendant trois jours, les troupes traditionnelles se sont succédé sur scène.

Une occasion de transmettre aux jeunes la richesse du patrimoine Kongo.','/images/culture.jpg','10000000-0000-0000-0000-000000000008','published',false,720, now() - interval '1 day 6 hours'),
 ('Portrait : la nouvelle voix qui fait vibrer Matadi','portrait-nouvelle-voix-matadi','Rencontre avec une jeune chanteuse qui fait sensation sur TikTok.','Révélée sur les réseaux sociaux, elle prépare aujourd''hui son premier album.

Elle nous raconte son parcours et ses ambitions.','/images/music.jpg','10000000-0000-0000-0000-000000000006','published',false,630, now() - interval '2 days 2 hours');

insert into public.videos (title, youtube_url, category, duration, views) values
 ('Reportage : la vie au port de Matadi','https://www.youtube.com/watch?v=ysz5S6PUM-U','Reportages','12:34',3200),
 ('JT 20H – Édition du soir','https://www.youtube.com/watch?v=jfKfPfyJRdk','JT 20H','24:10',5400),
 ('Interview : un artiste du Kongo Central','https://www.youtube.com/watch?v=aqz-KE-bpKQ','Interviews','08:45',2100);

insert into public.emissions (name, schedule, presenter, description, image_url, position) values
 ('JT 20H','Chaque soir 20H','Rédaction SIM''S TV','Le journal télévisé de référence du Kongo Central : actualité provinciale, nationale et internationale.','/images/studio.jpg',1),
 ('Débat du Jour','Du lundi au vendredi 18H30','Équipe Débat','Les sujets qui font l''actualité débattus par des invités, experts et citoyens.','/images/debate.jpg',2),
 ('Culture & Voix','Samedi 18H','Équipe Culture','Musique, artistes et traditions : la culture congolaise dans toute sa richesse.','/images/culture.jpg',3);

insert into public.site_content (key, value) values
 ('histoire','SIM''S TV est née à Matadi avec une ambition simple : donner au Kongo Central une chaîne d''information proche de ses habitants. D''abord présente sur les réseaux sociaux, la chaîne est devenue une référence locale pour l''actualité, la culture et le débat.'),
 ('mission','Informer avec rigueur, valoriser la culture Kongo et donner la parole aux citoyens du Kongo Central.'),
 ('vision','Devenir la première chaîne médiatique du Kongo Central, accessible partout, sur tous les écrans.'),
 ('equipe','Une rédaction de journalistes, reporters, monteurs et présentateurs basés à Matadi, au service de l''information de proximité.');