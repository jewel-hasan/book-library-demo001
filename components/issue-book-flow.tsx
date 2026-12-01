'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, BookOpen, UserRound, ArrowRight } from 'lucide-react';
import { getSupabase, LOAN_DAYS, formatDateBn, type Book } from '@/lib/supabase';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

type MemberRow = { id: string; name: string; phone: string | null; status: string };

type Props = {
  open: boolean;
  onClose: () => void;
  onIssued: () => void;
};

export function IssueBookFlow({ open, onClose, onIssued }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [bookSearch, setBookSearch] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [bookId, setBookId] = useState<string | null>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [issuing, setIssuing] = useState(false);

  const load = async () => {
    setLoading(true);
    const supabase = getSupabase();
    const [booksRes, membersRes] = await Promise.all([
      supabase.from('books').select('*').gt('available_copies', 0).order('title'),
      supabase.from('members').select('id, name, phone, status').eq('status', 'সক্রিয়').order('name'),
    ]);
    if (booksRes.error || membersRes.error) toast.error('তথ্য লোড করা যায়নি');
    setBooks(booksRes.data || []);
    setMembers(membersRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (open) {
      setStep(1);
      setBookId(null);
      setMemberId(null);
      setBookSearch('');
      setMemberSearch('');
      load();
    }
  }, [open]);

  const filteredBooks = books.filter(
    (b) =>
      !bookSearch.trim() ||
      b.title.toLowerCase().includes(bookSearch.trim().toLowerCase()) ||
      b.author.toLowerCase().includes(bookSearch.trim().toLowerCase())
  );
  const filteredMembers = members.filter(
    (m) => !memberSearch.trim() || m.name.toLowerCase().includes(memberSearch.trim().toLowerCase())
  );

  const selectedBook = books.find((b) => b.id === bookId) || null;
  const selectedMember = members.find((m) => m.id === memberId) || null;

  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + LOAN_DAYS);

  const handleIssue = async () => {
    if (!selectedBook || !selectedMember) return;
    setIssuing(true);
    const supabase = getSupabase();
    const { error: loanError } = await supabase.from('loans').insert({
      book_id: selectedBook.id,
      member_id: selectedMember.id,
      due_at: dueAt.toISOString(),
    });
    if (loanError) {
      toast.error('বই ইস্যু করা যায়নি');
      setIssuing(false);
      return;
    }
    await supabase
      .from('books')
      .update({ available_copies: selectedBook.available_copies - 1 })
      .eq('id', selectedBook.id);
    setIssuing(false);
    toast.success(`"${selectedBook.title}" → ${selectedMember.name} — ফেরতের তারিখ ${formatDateBn(dueAt.toISOString())}`);
    onClose();
    onIssued();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>নতুন বই ইস্যু</DialogTitle>
          <DialogDescription>
            {step === 1 ? 'ধাপ ১ — কোন বই দেওয়া হবে নির্বাচন করুন' : 'ধাপ ২ — কোন সদস্যকে দেওয়া হবে নির্বাচন করুন'}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : step === 1 ? (
          <>
            <Input
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder="বই বা লেখকের নাম খুনুন…"
            />
            <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border/70 p-1">
              {filteredBooks.map((b) => (
                <button
                  key={b.id} type="button"
                  onClick={() => { setBookId(b.id); setStep(2); }}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
                >
                  <span className="h-8 w-6 shrink-0 rounded-sm" style={{ backgroundColor: b.cover_color || '#0F766E' }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{b.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{b.author}</span>
                  </span>
                  <Badge variant="secondary" className="shrink-0">{b.available_copies.toLocaleString('bn-BD')} কপি</Badge>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
              {filteredBooks.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">কোনো বই নেই বা সব বই ধারে আছে</p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-lg bg-muted/60 px-3 py-2.5">
              <BookOpen className="h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{selectedBook?.title}</p>
                <p className="text-xs text-muted-foreground">{selectedBook?.author}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>পরিবর্তন</Button>
            </div>
            <Input
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="সদস্যের নাম খুনুন…"
            />
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-border/70 p-1">
              {filteredMembers.map((m) => (
                <button
                  key={m.id} type="button"
                  onClick={() => setMemberId(m.id)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${memberId === m.id ? 'bg-primary/10 ring-1 ring-primary' : 'hover:bg-accent'}`}
                >
                  <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{m.name}</span>
                    {m.phone && <span className="block text-xs text-muted-foreground">{m.phone}</span>}
                  </span>
                  {memberId === m.id && <Badge>নির্বাচিত</Badge>}
                </button>
              ))}
              {filteredMembers.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">কোনো সক্রিয় সদস্য নেই</p>
              )}
            </div>
          </>
        )}

        <DialogFooter>
          {step === 2 && <Button variant="ghost" onClick={() => setStep(1)}>পেছনে</Button>}
          <Button variant="outline" onClick={onClose}>বাতিল</Button>
          {step === 2 && (
            <Button onClick={handleIssue} disabled={!memberId || issuing}>
              {issuing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              ইস্যু করুন ({formatDateBn(dueAt.toISOString())} এ ফেরত)
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
