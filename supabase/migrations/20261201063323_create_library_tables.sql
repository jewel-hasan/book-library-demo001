/*
# Create library tables (books, members, loans) — single-tenant, no auth

1. New Tables
- `books` — the library's Bengali book collection
  - `id` (uuid, primary key)
  - `title` (text, not null) — book title in Bengali
  - `author` (text, not null) — author name
  - `category` (text, not null) — e.g. উপন্যাস, কবিতা, ইতিহাস
  - `isbn` (text, nullable)
  - `shelf` (text, nullable) — shelf location in the library
  - `total_copies` (integer, not null, default 1)
  - `available_copies` (integer, not null, default 1)
  - `description` (text, nullable)
  - `published_year` (integer, nullable)
  - `cover_color` (text, nullable) — hex color for the cover placeholder
  - `created_at` (timestamp)
- `members` — library members
  - `id` (uuid, primary key)
  - `name` (text, not null) — member name in Bengali
  - `phone` (text, nullable)
  - `email` (text, nullable)
  - `address` (text, nullable)
  - `membership_type` (text, not null, default 'সাধারণ') — সাধারণ / বিশেষ / আজীবন
  - `status` (text, not null, default 'সক্রিয়') — সক্রিয় / নিষ্ক্রিয়
  - `joined_at` (timestamp, default now)
  - `created_at` (timestamp)
- `loans` — book issue/return records
  - `id` (uuid, primary key)
  - `book_id` (uuid, not null, foreign key to books)
  - `member_id` (uuid, not null, foreign key to members)
  - `issued_at` (timestamp, default now)
  - `due_at` (timestamp, not null) — return deadline
  - `returned_at` (timestamp, nullable) — set when returned
  - `fine` (numeric, default 0) — fine amount in Taka
  - `notes` (text, nullable)
  - `created_at` (timestamp)

2. Security
- Enable RLS on all three tables.
- Grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated (single-tenant app, no sign-in — data intentionally shared).
- Full CRUD policies scoped TO anon, authenticated.

3. Notes
- No auth in this app; every policy targets anon + authenticated.
- `available_copies` is updated by the app when books are issued/returned.
- Fine is calculated as 5 Taka per day overdue (up to 100 Taka cap applied in app logic).
*/

CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  category text NOT NULL DEFAULT 'উপন্যাস',
  isbn text,
  shelf text,
  total_copies integer NOT NULL DEFAULT 1,
  available_copies integer NOT NULL DEFAULT 1,
  description text,
  published_year integer,
  cover_color text DEFAULT '#0F766E',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  email text,
  address text,
  membership_type text NOT NULL DEFAULT 'সাধারণ',
  status text NOT NULL DEFAULT 'সক্রিয়',
  joined_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  issued_at timestamptz NOT NULL DEFAULT now(),
  due_at timestamptz NOT NULL,
  returned_at timestamptz,
  fine numeric(10,2) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_books_title ON books (title);
CREATE INDEX IF NOT EXISTS idx_books_category ON books (category);
CREATE INDEX IF NOT EXISTS idx_members_name ON members (name);
CREATE INDEX IF NOT EXISTS idx_loans_book ON loans (book_id);
CREATE INDEX IF NOT EXISTS idx_loans_member ON loans (member_id);
CREATE INDEX IF NOT EXISTS idx_loans_returned ON loans (returned_at);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON books TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON members TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON loans TO anon, authenticated;

DROP POLICY IF EXISTS "books_select" ON books;
CREATE POLICY "books_select" ON books FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "books_insert" ON books;
CREATE POLICY "books_insert" ON books FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "books_update" ON books;
CREATE POLICY "books_update" ON books FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "books_delete" ON books;
CREATE POLICY "books_delete" ON books FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "members_select" ON members;
CREATE POLICY "members_select" ON members FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "members_insert" ON members;
CREATE POLICY "members_insert" ON members FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "members_update" ON members;
CREATE POLICY "members_update" ON members FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "members_delete" ON members;
CREATE POLICY "members_delete" ON members FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "loans_select" ON loans;
CREATE POLICY "loans_select" ON loans FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "loans_insert" ON loans;
CREATE POLICY "loans_insert" ON loans FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "loans_update" ON loans;
CREATE POLICY "loans_update" ON loans FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "loans_delete" ON loans;
CREATE POLICY "loans_delete" ON loans FOR DELETE
TO anon, authenticated USING (true);
