-- ============================================================
-- BELLA BESUUD PORTFOLIO — SUPABASE SQL SCHEMA
-- Run this in your Supabase project's SQL Editor
-- ============================================================

-- SITE SETTINGS (key-value store for all page text, URLs, etc.)
create table if not exists site_settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- HOME STICKERS (floating images on hero)
create table if not exists home_stickers (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt_text text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- CASE STUDIES
create table if not exists case_studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  slug text unique not null,
  short_description text,
  cover_image_url text,
  overview text,
  problem text,
  research text,
  design_decisions text,
  final_product text,
  reflection text,
  prototype_video_url text,
  tags jsonb default '[]',
  meta_info jsonb default '{}',
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- OTHER WORK / B-SIDES GALLERY
create table if not exists other_work (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  category text,
  caption text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table site_settings enable row level security;
alter table home_stickers enable row level security;
alter table case_studies enable row level security;
alter table other_work enable row level security;

-- Public read access (anyone can view portfolio content)
create policy "Public read site_settings" on site_settings for select using (true);
create policy "Public read home_stickers" on home_stickers for select using (true);
create policy "Public read case_studies" on case_studies for select using (true);
create policy "Public read other_work" on other_work for select using (true);

-- Authenticated write access (only logged-in admin can edit)
create policy "Auth write site_settings" on site_settings for all using (auth.role() = 'authenticated');
create policy "Auth write home_stickers" on home_stickers for all using (auth.role() = 'authenticated');
create policy "Auth write case_studies" on case_studies for all using (auth.role() = 'authenticated');
create policy "Auth write other_work" on other_work for all using (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE BUCKET
-- Run this after the SQL above, in the same SQL Editor
-- ============================================================

insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

-- Allow public to read files from the images bucket
create policy "Public read images" on storage.objects
  for select using (bucket_id = 'images');

-- Allow authenticated users to upload/delete
create policy "Auth upload images" on storage.objects
  for insert with check (bucket_id = 'images' and auth.role() = 'authenticated');

create policy "Auth delete images" on storage.objects
  for delete using (bucket_id = 'images' and auth.role() = 'authenticated');

create policy "Auth update images" on storage.objects
  for update using (bucket_id = 'images' and auth.role() = 'authenticated');

-- ============================================================
-- SEED DATA — Default home page content
-- ============================================================

insert into site_settings (key, value) values
  ('home_name', 'Bella Besuud'),
  ('home_tagline', 'UX Design · Creative · Fun'),
  ('home_bio', 'Product designer passionate about social good and human-centered design.'),
  ('hero_photo_url', ''),
  ('about_bio', ''),
  ('about_photo_url', ''),
  ('resume_url', '')
on conflict (key) do nothing;

-- ============================================================
-- SEED DATA — Case Studies
-- ============================================================

insert into case_studies (title, subtitle, slug, short_description, overview, problem, research, design_decisions, final_product, reflection, prototype_video_url, tags, meta_info, sort_order)
values
(
  'Fresh Lifelines for Youth',
  'Designing a Mobile Case Management App for Justice-Impacted Youth',
  'fresh-lifelines-for-youth',
  'A two-sided mobile platform helping justice-impacted youth and their coaches stay connected, track goals, and navigate the legal system.',
  'In Winter 2025, I worked as a contract designer for Fresh Lifelines for Youth (FLY), a Bay Area non-profit serving 2,500 justice-impacted youth ages 11–24 annually. FLY wanted to move beyond paper-based case management and build a mobile app to help justice-impacted youth unlock their potential, disrupt the pipeline to prison, and advance justice in California and beyond. We designed a two-sided mobile platform with youth- and coach-oriented interfaces.',
  'Coaches meet with youth only 1–2 times per month. Without consistent support in between — communication, goal tracking, legal guidance — youth were disengaging, missing meetings, and falling through the cracks. Youth goals tracked on paper were easily lost. During law enforcement encounters, youth had no immediate resource to reference their legal rights.',
  'Via FLY''s network, we connected directly with youth members, coaches, and program staff. Youth told us goals need to feel self-motivated, phones are their primary access point, and legal rights knowledge matters in real-world encounters. Coaches needed to monitor youth progress at a glance, a centralized way to communicate, and integration with existing workflow.',
  '(1) Reschedule in Chat: Coaches told us youth don''t show up rather than communicate they need to reschedule. Insight: rescheduling requires mental & emotional effort. We reduced friction by embedding rescheduling inside the existing chat flow — no formal request, just a quick ask.

(2) Goal Tracker: Replaced paper forms with a digital, collaborative goal tracker. Coaches can suggest edits while youth still own their goals. Added gamified streaks with celebratory pop-ups and reminder notifications to make consistency feel rewarding.',
  'A mobile app featuring: goal tracker, know your rights, 1:1 messaging, group channels, daily affirmations, and engagement reports.

"This app will revolutionize the way that staff and youth engage with the meaningful work that we do." — Melissa Poling, Director of FLY',
  'Designing for trust takes intentionality — every micro-decision carries weight when your users are youth who''ve experienced trauma. Confirm requirements and then confirm again — the ETO integration need only surfaced during testing. Two different users, one cohesive system — youth needed warmth and simplicity; case managers needed efficiency and visibility.',
  null,
  '["Mobile", "Social Good", "Case Management"]',
  '{"type": "Client Project", "role": "Product Designer", "team": "1 PM, 1 Design Manager, 6 Designers", "timeline": "5 months"}',
  0
),
(
  'GreenZone',
  'Making data accessible to protect Mongolian rangelands and the traditional nomadic lifestyle',
  'greenzone',
  'A data visualization platform bridging rangeland science and policymaking to protect Mongolia''s 71 million livestock and nomadic herder communities.',
  'As a Mongolian-American, the challenges of my ancestral homeland lie close to my heart. While at Cornell, I met a Mongolian entrepreneur who co-founded GreenZone Analytics. As a member of Hack4Impact, I brought the project to my team and together we transformed their idea into a tangible data visualization website — bridging my personal roots with tech to create meaningful impact.',
  'Mongolian rangelands are home to 300,000 nomadic herders and 71 million livestock, but are suffering degradation due to overgrazing and climate change. Rangeland data is buried in government PDFs. Policymakers lack understanding of herders'' challenges, leading to ineffective legislation. Herders want to use technology to make better decisions but lack accessible tools.',
  'Through GreenZone''s network, I connected with Mongolian data scientists and policymakers. Key findings: rangeland data is inaccessible; visualizations are most effective for communicating complex data; policymakers lack knowledge leading to ineffective legislation; herders are eager to leverage digital tools.',
  '(1) Vertical side panel chosen — aligns with familiar design patterns for Mongolian users (Facebook), provides clear sequential experience, more space for map interaction.

(2) Tags over checkboxes for data layer controls — color-coded filters are easier to scan and better utilize space.

(3) Radio buttons for mutually exclusive layers — most clearly communicated that only one layer can be selected.

(4) Iterated hotbar language after user testing revealed 5/5 users were confused by the layer switch button wording.',
  'A data platform featuring: interactive map with rangeland health visualization, aimag and soum data views, searchable regions, data control panel, and user sign-up.',
  'Balance client wants and user needs — when GreenZone''s desires clashed with research, I used data to align everyone. Confirm requirements regularly — GreenZone was the technical expert and weekly check-ins were essential. Make decisions driven by client needs and goals — translate ambiguous wants into clear product requirements.',
  null,
  '["Data Visualization", "Web", "Social Good", "Environment"]',
  '{"type": "Client Project (Personal Mission to Give Back)", "role": "Product Lead", "team": "1 PL, 1 TL, 2 Designers, 5 Developers", "timeline": "Fall 2024, 4 months"}',
  1
),
(
  'Lagos Food Bank Initiative',
  'Streamlining volunteer & event management for a non-profit fighting malnutrition and hunger in Nigeria',
  'lagos-food-bank',
  'A three-tiered web app serving 24,000+ volunteers across Nigeria, making it easier to discover events, track attendance, and manage program administration.',
  'Lagos Food Bank Initiative conducts targeted outreach programs with 24,000+ registered volunteers and over 2 million beneficiaries impacted across 9 programs. Their existing volunteer management system was inefficient and frustrating for volunteers, supervisors, and admins alike.',
  'The volunteer management workflow was inefficient and confusing across all three user types. LFBI had an established, complex workflow, so the solution needed to complement their existing process for seamless adoption — not replace it entirely.',
  'We identified three distinct member types: Volunteers, Supervisors, and Admins. Volunteers needed easier event discovery and registration. Supervisors needed faster event management and attendance tracking. Admins needed streamlined reference and approval workflows. The solution needed 3 distinct security authorization levels.',
  '(1) Event Duplication for recurring events — chosen over templates due to dev constraints; reduces the pain of recreating recurring events from scratch.

(2) Timeline Layout for My Events page — helps users focus on their closest upcoming event, displays events chronologically, better scannability, wider cards give poster images room to provide event context.

(3) Atomic Design system — built modular components to make responsive design feasible for developers, with desktop templates that scale to mobile.',
  'A web app for three user types: Volunteers (browse and register for events), Supervisors (manage events, take attendance, handle cancellations), Admins (approve reference requests, check volunteer hours).',
  'Communicating with devs to choose designs that are feasible. Balancing client needs without disrupting their existing workflow. Designing a future-proof product that functions post-handoff with minimal upkeep.',
  null,
  '["Web App", "Social Good", "Volunteer Management", "Responsive Design"]',
  '{"type": "Client Project (Personal Mission to Give Back)", "role": "Product Designer", "team": "1 PM, 1 TL, 3 Designers, 7 Developers", "timeline": "Spring–Fall 2023, 8 months"}',
  2
);
