# Blogs — A Full-Stack Blogging Platform

A full-stack blogging platform where users can read, write, and publish posts. Built with Next.js, MongoDB, and JWT-based authentication including email verification.

🔗 **Live:** [www.bishesh0.com.np/blog](https://www.bishesh0.com.np/blog)

---

## Features

- **Authentication** — Sign up with email verification, login with JWT tokens, password hashing with bcryptjs
- **Blog Posts** — Create, publish, and read posts with tag support
- **Pictures** — Add pictures to posts with a button, by pasting or by drag and drop
- **Email Verification** — Account verification flow via Nodemailer + Mailtrap
- **Input Validation** — Server-side validation with Zod
- **Protected Routes** — Write and publish actions require authenticated users

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Pictures | Vercel Blob |
| Email | Nodemailer + Mailtrap |
| Validation | Zod |
| Styling | Tailwind CSS v4 |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB Atlas account
- A Mailtrap account (for email)

### Installation

```bash
git clone https://github.com/Bishuthapa/Blogs.git
cd Blogs
npm install
```

### Environment Variables

Create a `.env.local` file in the root:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
TOKEN_SECRET=your_jwt_secret_key
MAILTRAP_TOKEN=your_mailtrap_token
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Optional, see "Admin accounts"
ADMIN_USER_IDS=
```

`MONGODB_URI` is also needed by `npm run build`, because published posts are built into static pages.
The public address of the site is set in `lib/site.ts`.

### Admin accounts

An admin can delete anyone's published post. Admins cannot edit other people's posts or see their drafts.
Everyone else can delete only their own posts.

1. Log in and open your profile. Your user id is the last part of the address: `/blog/profile/<id>`.
2. Set `ADMIN_USER_IDS` to that id. Separate several ids with commas.
3. Restart the app. On Vercel, add the variable under **Settings → Environment Variables** for Production, then redeploy.

Without this setting nobody is an admin. To remove an admin, take the id out and restart or redeploy.
It takes effect as soon as the app is running again, even if that person is still logged in.
The setting is only read on the server, so do not give it a `NEXT_PUBLIC_` prefix.

### Picture Uploads

Pictures in posts are stored in [Vercel Blob](https://vercel.com/docs/vercel-blob). To turn uploads on:

1. In the Vercel project, open **Storage** and create a **Blob** store with **public** access.
2. Connect it to the project. Vercel then sets `BLOB_STORE_ID` by itself; no key is needed on the live site.
3. Deploy the site again.

To upload from your own computer as well, tick "Add a read-write token env var" when connecting the store, and
copy the token into `.env.local`. Never commit it or share it:

```env
BLOB_READ_WRITE_TOKEN=your_blob_read_write_token
```

Without these variables everything else works, and the editor says that picture upload is not set up.

Only JPEG, PNG, WebP and GIF files up to 4 MB are stored. Vercel's free plan blocks the whole store for 30 days
when a limit is passed, so `lib/upload-limits.ts` stops uploads before that. Deleting a post does not delete its
pictures.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Tests

```bash
npm test
```

This builds the site and checks accounts, post ownership, drafts and login redirects against it.
GitHub runs the same command on every pull request (`.github/workflows/tests.yml`).

To run it on your computer you need Node.js 24 and an empty MongoDB on port 27017, for example
`docker run --rm -p 27017:27017 mongo:8`. Set `TEST_MONGODB_URI` for another port. Only local, empty
databases are accepted, and no real email is sent.

---

## Project Structure

```
├── app/              # Next.js App Router (pages + API routes)
├── components/       # Reusable UI components
├── core/
│   └── models/       # Mongoose models (Blog, User)
├── lib/              # DB connection, utilities
├── types/            # TypeScript interfaces
├── validators/       # Zod validation schemas
├── tests/            # Account and access tests
└── utils/            # Helper functions
```

---

## Data Models

**User** — username, email, hashed password, avatar, email verification status, password reset tokens

**Blog** — title, content, author (ref: User), tags, published status, timestamps. Indexed on `createdAt`, `published`, and `tags` for query performance.

---

## Author

**Bishu Thapa** — [GitHub](https://github.com/Bishuthapa) · [LinkedIn](https://www.linkedin.com/in/bishu-t-53b239277/) · [Portfolio](https://bishesh-thapa.com.np)