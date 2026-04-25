# Bella Besuud — Portfolio Website

A full-stack UX design portfolio with a public-facing site and a password-protected admin CMS.

**Tech stack:** React + Vite, React Router v6, Supabase (Postgres + Auth + Storage), Tailwind CSS, Vercel.

---

## Local Development Setup

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
npm install
```

### 2. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Once created, go to **Project Settings → API**.
3. Copy your **Project URL** and **anon public** key.

### 3. Run the database schema

1. In your Supabase project, go to **SQL Editor**.
2. Open the file `supabase-schema.sql` from this repo.
3. Paste the entire contents into the SQL Editor and click **Run**.

This creates all tables, sets up storage, configures row-level security, and seeds the 3 initial case studies.

### 4. Create an admin user

1. In Supabase, go to **Authentication → Users**.
2. Click **Add user → Create new user**.
3. Enter your email and a strong password — this is what you'll use to log into `/admin`.

### 5. Set up environment variables

Copy the example file:
```bash
cp .env.example .env
```

Edit `.env` and fill in your Supabase credentials:
```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 6. Run locally

```bash
npm run dev
```

Visit `http://localhost:5173` for the public site.
Visit `http://localhost:5173/admin` for the CMS (log in with the user you created in step 4).

---

## Deploying to Vercel

### 1. Push code to GitHub

```bash
# Create a new repo at github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

### 2. Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and log in (or sign up — it's free).
2. Click **Add New → Project**.
3. Import your GitHub repository.
4. Vercel will auto-detect it as a Vite project. The default settings are correct.

### 3. Add environment variables in Vercel

Before deploying, click **Environment Variables** in the Vercel project setup:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | Your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon public key |

### 4. Deploy

Click **Deploy**. Vercel will build and deploy your site.

Every time you push to `main`, Vercel will automatically redeploy.

---

## Using the Admin CMS

Navigate to `/admin` on your deployed site (or `localhost:5173/admin` locally).

- **Home Page** — Edit your name, tagline, bio, hero photo, and floating sticker images
- **Case Studies** — Add, edit, or delete case studies including all text, cover image, and prototype video link
- **About Page** — Edit your photo and bio
- **B-Sides Gallery** — Upload images and assign categories
- **Resume PDF** — Upload your resume PDF (appears as the Resume link in the navbar)

---

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx          # Top navigation bar
│   └── ProtectedRoute.jsx  # Redirects unauthenticated users
├── context/
│   └── AuthContext.jsx     # Supabase auth state
├── lib/
│   └── supabase.js         # Supabase client
├── pages/
│   ├── Home.jsx            # Home page with hero + case study grid
│   ├── About.jsx           # About page
│   ├── OtherWork.jsx       # B-Sides gallery
│   ├── CaseStudyDetail.jsx # Individual case study page
│   └── admin/
│       ├── AdminLogin.jsx
│       ├── AdminLayout.jsx
│       ├── AdminHome.jsx
│       ├── AdminCaseStudies.jsx
│       ├── AdminAbout.jsx
│       ├── AdminOtherWork.jsx
│       └── AdminResume.jsx
└── App.jsx                 # Routes
```
# bella-portfolio
# bella-portfolio
