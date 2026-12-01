'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Users, Repeat, AlertTriangle, Plus, ArrowRight, Loader2 } from 'lucide-react';
import { getSupabase, formatDateBn, calcFine, type Book, type Member, type Loan } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const supabase = getSupabase();
      const [booksRes, membersRes, loansRes] = await Promise.all([
        supabase.from('books').select('*'),
        supabase.from('members').select('*'),
        supabase
          .from('loans')
          .select('*, books(title, author, cover_color), members(name, phone)')
          .is('returned_at', null)
          .order('due_at', { ascending: true }),
      ]);
      if (booksRes.data) setBooks(booksRes.data);
      if (membersRes.data) setMembers(membersRes.data);
      if (loansRes.data) setLoans(loansRes.data);
      setLoading(false);
    })();
  }, []);

  const totalCopies = books.reduce((s, b) => s + b.total_copies, 0);
  const availableCopies = books.reduce((s, b) => s + b.available_copies, 0);
  const today = new Date();
  const overdue = loans.filter((l) => new Date(l.due_at) < today);
  const activeMembers = members.filter((m) => m.status === 'সক্রিয়');

  const stats = [
    { label: 'মোট বইয়ের শিরোনাম', value: books.length, icon: BookOpen, sub: `মোট কপি: ${totalCopies}`, color: 'bg-teal-600' },
    { label: 'মোট সদস্য', value: members.length, icon: Users, sub: `সক্রিয়: ${activeMembers.length}`, color: 'bg-amber-600' },
    { label: 'বিতরণকৃত বই', value: loans.length, icon: Repeat, sub: `কক্ষে আছে: ${totalCopies - availableCopies}`, color: 'bg-blue-700' },
    { label: 'সময়োত্তীর্ণ বই', value: overdue.length, icon: AlertTriangle, sub: 'ফেরত প্রয়োজন', color: 'bg-red-600' },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 px-6 py-10 text-white shadow-lg sm:px-10">
        <p className="text-sm font-medium text-teal-200">স্বাগতম</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          পাঠশালা লাইব্রেরিতে
        </h1>
        <p className="mt-2 max-w-xl text-sm text-teal-100/90">
          আপনার বাংলা বইয়ের সংগ্রহ, সদস্য ও বই বিতরণ এক জায়গা থেকে সহজে ব্যবস্থাপনা করুন।
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="secondary" className="bg-white text-teal-900 hover:bg-teal-50">
            <Link href="/books"><BookOpen className="mr-2 h-4 w-4" />বইয়ের তালিকা</Link>
          </Button>
          <Button asChild variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <Link href="/loans"><Repeat className="mr-2 h-4 w-4" />বই ইস্যু করুন</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, sub, color }) => (
          <Card key={label} className="border-border/70 shadow-sm transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color} text-white shadow-sm`}>
                <Icon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="text-3xl font-bold tracking-tight tabular-nums">{value.toLocaleString('bn-BD')}</p>
                <p className="truncate text-sm text-muted-foreground">{label}</p>
                <p className="truncate text-xs text-muted-foreground/80">{sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/70 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">সম্প্রতি ইস্যুকৃত বই</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary">
              <Link href="/loans">সব দেখুন <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loans.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">এখনো কোনো বই ইস্যু করা হয়নি</p>
            ) : (
              <ul className="divide-y divide-border/70">
                {loans.slice(0, 6).map((loan) => {
                  const isOverdue = new Date(loan.due_at) < today;
                  return (
                    <li key={loan.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="h-9 w-7 shrink-0 rounded-sm shadow-sm"
                          style={{ backgroundColor: loan.books?.cover_color || '#0F766E' }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{loan.books?.title || 'অজানা বই'}</p>
                          <p className="truncate text-xs text-muted-foreground">{loan.members?.name}</p>
                        </div>
                      </div>
                      <Badge variant={isOverdue ? 'destructive' : 'secondary'} className="shrink-0">
                        {isOverdue ? 'সময়োত্তীর্ণ' : `ফেরত: ${formatDateBn(loan.due_at)}`}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">নতুন সংযোজন — বই</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary">
              <Link href="/books">সব দেখুন <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            {books.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">কোনো বই নেই</p>
                <Button asChild size="sm" className="mt-3">
                  <Link href="/books"><Plus className="mr-1 h-4 w-4" />প্রথম বই যোগ করুন</Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {books.slice(0, 6).map((book) => (
                  <li key={book.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-9 w-7 shrink-0 items-end justify-center rounded-sm p-1 shadow-sm"
                        style={{ backgroundColor: book.cover_color || '#0F766E' }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{book.title}</p>
                        <p className="truncate text-xs text-muted-foreground">{book.author}</p>
                      </div>
                    </div>
                    <Badge
                      variant={book.available_copies > 0 ? 'secondary' : 'destructive'}
                      className="shrink-0"
                    >
                      {book.available_copies > 0
                        ? `${book.available_copies.toLocaleString('bn-BD')} কপি আছে`
                        : 'সম্পূর্ণ ধারে আছে'}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
