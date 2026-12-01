'use client';

import { createClient } from '@supabase/supabase-js';

export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  isbn: string | null;
  shelf: string | null;
  total_copies: number;
  available_copies: number;
  description: string | null;
  published_year: number | null;
  cover_color: string | null;
  created_at: string;
};

export type Member = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  membership_type: string;
  status: string;
  joined_at: string;
  created_at: string;
};

export type Loan = {
  id: string;
  book_id: string;
  member_id: string;
  issued_at: string;
  due_at: string;
  returned_at: string | null;
  fine: number;
  notes: string | null;
  created_at: string;
  books?: { title: string; author: string; cover_color: string | null } | null;
  members?: { name: string; phone: string | null } | null;
};

type Database = {
  public: {
    Tables: {
      books: {
        Row: Book;
        Insert: BookInsert;
        Update: Partial<BookInsert>;
        Relationships: [];
      };
      members: {
        Row: Member;
        Insert: MemberInsert;
        Update: Partial<MemberInsert>;
        Relationships: [];
      };
      loans: {
        Row: Loan;
        Insert: LoanInsert;
        Update: LoanReturnUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: { [_ in string]: never };
    CompositeTypes: { [_ in string]: never };
  };
};

let client: SupabaseClient<Database> | null = null;

export function getSupabase() {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) throw new Error('Supabase configuration missing');
    client = createClient<Database>(url, anon);
  }
  return client;
}

export type BookInsert = {
  title: string;
  author: string;
  category: string;
  shelf: string | null;
  total_copies: number;
  available_copies: number;
  published_year: number | null;
  description: string | null;
  cover_color: string;
};

export type MemberInsert = {
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  membership_type: string;
  status: string;
};

export type LoanInsert = {
  book_id: string;
  member_id: string;
  due_at: string;
};

export type LoanReturnUpdate = {
  returned_at: string;
  fine: number;
};

export const LOAN_DAYS = 14;
export const FINE_PER_DAY = 5;
export const FINE_CAP = 100;

export function calcFine(dueAt: string, returnedAt?: string | null): number {
  const due = new Date(dueAt).getTime();
  const end = returnedAt ? new Date(returnedAt).getTime() : Date.now();
  const daysLate = Math.floor((end - due) / 86400000);
  if (daysLate <= 0) return 0;
  return Math.min(daysLate * FINE_PER_DAY, FINE_CAP);
}

export function formatDateBn(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  const months = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];
  const bn = (n: number) => n.toLocaleString('bn-BD');
  return `${bn(d.getDate())} ${months[d.getMonth()]}, ${bn(d.getFullYear())}`;
}

export const MEMBERSHIP_TYPES = ['সাধারণ', 'বিশেষ', 'আজীবন'] as const;
export const MEMBER_STATUSES = ['সক্রিয়', 'নিষ্ক্রিয়'] as const;
export const BOOK_CATEGORIES = [
  'উপন্যাস', 'কবিতা', 'গল্প', 'ইতিহাস', 'আত্মজীবনী', 'ধর্ম', 'বিজ্ঞান', 'শিশুসাহিত্য', 'অন্যান্য',
] as const;

export const STATUS_COLORS: Record<string, string> = {
  'সক্রিয়': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'নিষ্ক্রিয়': 'bg-stone-100 text-stone-600 border-stone-200',
};

export const MEMBERSHIP_COLORS: Record<string, string> = {
  'সাধারণ': 'bg-teal-50 text-teal-800 border-teal-200',
  'বিশেষ': 'bg-amber-50 text-amber-800 border-amber-200',
  'আজীবন': 'bg-rose-50 text-rose-800 border-rose-200',
};
