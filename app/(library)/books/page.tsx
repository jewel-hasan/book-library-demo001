'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Search, Plus, Pencil, Trash2, Loader2, BookMarked, Repeat } from 'lucide-react';
import {
  getSupabase, BOOK_CATEGORIES, formatDateBn,
  type Book, type BookInsert,
} from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { MemberPickerDialog } from '@/components/member-picker-dialog';

const COVER_COLORS = ['#0F766E', '#B45309', '#1E40AF', '#B91C1C', '#155E75', '#6D28D9', '#4C1D95', '#C2410C'];

type BookForm = {
  title: string;
  author: string;
  category: string;
  shelf: string;
  total_copies: number;
  published_year: string;
  description: string;
  cover_color: string;
};

const emptyForm: BookForm = {
  title: '', author: '', category: 'উপন্যাস', shelf: '',
  total_copies: 1, published_year: '', description: '',
  cover_color: COVER_COLORS[0],
};

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [form, setForm] = useState<BookForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [issueTarget, setIssueTarget] = useState<Book | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error } = await supabase.from('books').select('*').order('created_at', { ascending: false });
    if (error) {
      toast.error('বই লোড করা যায়নি');
    } else {
      setBooks(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      const matchesQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'all' || b.category === categoryFilter;
      return matchesQ && matchesCat;
    });
  }, [books, search, categoryFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (book: Book) => {
    setEditing(book);
    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      shelf: book.shelf || '',
      total_copies: book.total_copies,
      published_year: book.published_year ? String(book.published_year) : '',
      description: book.description || '',
      cover_color: book.cover_color || COVER_COLORS[0],
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.author.trim()) {
      toast.error('বইয়ের নাম ও লেখকের নাম দিন');
      return;
    }
    setSaving(true);
    const supabase = getSupabase();
    const issued = editing ? editing.total_copies - editing.available_copies : 0;
    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category,
      shelf: form.shelf.trim() || null,
      total_copies: Math.max(form.total_copies, editing ? issued : 0),
      available_copies: Math.max(form.total_copies - issued, 0),
      published_year: form.published_year ? parseInt(form.published_year, 10) : null,
      description: form.description.trim() || null,
      cover_color: form.cover_color,
    };
    const { error } = editing
      ? await supabase.from('books').update(payload as BookInsert).eq('id', editing.id)
      : await supabase.from('books').insert(payload as BookInsert);
    setSaving(false);
    if (error) {
      toast.error('সংরক্ষণ করা যায়নি');
      return;
    }
    toast.success(editing ? 'বইয়ের তথ্য হালনাগাদ হয়েছে' : 'নতুন বই যোগ হয়েছে');
    setDialogOpen(false);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = getSupabase();
    const { data: activeLoans } = await supabase
      .from('loans').select('id').eq('book_id', deleteTarget.id).is('returned_at', null);
    if (activeLoans && activeLoans.length > 0) {
      toast.error('এই বই এখন ধারে আছে, ফেরত আসার আগে মুছে ফেলা যাবে না');
      setDeleteTarget(null);
      return;
    }
    const { error } = await supabase.from('books').delete().eq('id', deleteTarget.id);
    if (error) {
      toast.error('মুছে ফেলা যায়নি');
    } else {
      toast.success('বইটি মুছে ফেলা হয়েছে');
      load();
    }
    setDeleteTarget(null);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">বইয়ের তালিকা</h1>
          <p className="text-sm text-muted-foreground">
            {books.length.toLocaleString('bn-BD')} টি শিরোনাম
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="mr-2 h-4 w-4" />নতুন বই যোগ করুন
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="বই বা লেখকের নাম খুনুন…"
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="বিভাগ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">সব বিভাগ</SelectItem>
            {BOOK_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <BookMarked className="h-10 w-10 text-muted-foreground/50" />
            <p className="text-muted-foreground">কোনো বই পাওয়া যায়নি</p>
            <Button variant="outline" size="sm" onClick={openAdd}>
              <Plus className="mr-1 h-4 w-4" />বই যোগ করুন
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((book) => (
            <Card key={book.id} className="group overflow-hidden border-border/70 shadow-sm transition-all hover:shadow-md">
              <div className="flex gap-4 p-5">
                <div
                  className="flex h-28 w-20 shrink-0 flex-col items-center justify-between rounded-md p-2 text-white shadow-md"
                  style={{ backgroundColor: book.cover_color || '#0F766E' }}
                >
                  <span className="h-1 w-8 rounded bg-white/40" />
                  <span className="line-clamp-3 text-center text-[10px] font-semibold leading-snug">{book.title}</span>
                  <span className="text-[8px] opacity-70">{book.author.split(' ')[0]}</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="line-clamp-1 font-semibold leading-snug">{book.title}</h3>
                  <p className="line-clamp-1 text-sm text-muted-foreground">{book.author}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge variant="secondary" className="font-normal">{book.category}</Badge>
                    {book.shelf && (
                      <Badge variant="outline" className="font-normal">তাক: {book.shelf}</Badge>
                    )}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <Badge
                      className={book.available_copies > 0
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-red-200 bg-red-50 text-red-700'}
                      variant="outline"
                    >
                      {book.available_copies > 0
                        ? `${book.available_copies.toLocaleString('bn-BD')}/${book.total_copies.toLocaleString('bn-BD')} কপি আছে`
                        : 'সম্পূর্ণ ধারে'}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex border-t border-border/70 bg-muted/40">
                <Button
                  variant="ghost" size="sm"
                  className="flex-1 rounded-none text-primary hover:text-primary"
                  disabled={book.available_copies <= 0}
                  onClick={() => setIssueTarget(book)}
                >
                  <Repeat className="mr-1.5 h-4 w-4" />ইস্যু করুন
                </Button>
                <Button variant="ghost" size="sm" className="rounded-none" onClick={() => openEdit(book)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost" size="sm"
                  className="rounded-none text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(book)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'বইয়ের তথ্য সম্পাদনা' : 'নতুন বই যোগ করুন'}</DialogTitle>
            <DialogDescription>বইয়ের বিবরণ পূরণ করুন</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="title">বইয়ের নাম *</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="যেমন: পথের পাঁচালী" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="author">লেখক *</Label>
              <Input id="author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="যেমন: বিভূতিভূষণ বন্দ্যোপাধ্যায়" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>বিভাগ</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {BOOK_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shelf">তাক</Label>
                <Input id="shelf" value={form.shelf} onChange={(e) => setForm({ ...form, shelf: e.target.value })} placeholder="যেমন: ক-১" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="copies">মোট কপি</Label>
                <Input
                  id="copies" type="number" min={1}
                  value={form.total_copies}
                  onChange={(e) => setForm({ ...form, total_copies: Math.max(parseInt(e.target.value, 10) || 1, 1) })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="year">প্রকাশনার সাল</Label>
                <Input id="year" type="number" value={form.published_year} onChange={(e) => setForm({ ...form, published_year: e.target.value })} placeholder="যেমন: 1929" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>প্রচ্ছদের রং</Label>
              <div className="flex flex-wrap gap-2">
                {COVER_COLORS.map((color) => (
                  <button
                    key={color} type="button" aria-label={`রং ${color}`}
                    onClick={() => setForm({ ...form, cover_color: color })}
                    className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${form.cover_color === color ? 'border-foreground ring-2 ring-ring ring-offset-2' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="desc">সংক্ষিপ্ত বিবরণ</Label>
              <Textarea id="desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>বাতিল</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? 'হালনাগাদ করুন' : 'সংরক্ষণ করুন'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>বইটি মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.title} — এই বইটি স্থায়ীভাবে মুছে যাবে।
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              মুছে ফেলুন
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <MemberPickerDialog
        open={!!issueTarget}
        onClose={() => setIssueTarget(null)}
        book={issueTarget}
        onIssued={load}
      />
    </div>
  );
}
