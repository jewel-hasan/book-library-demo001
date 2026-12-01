'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  getSupabase, LOAN_DAYS, formatDateBn, calcFine, type Book,
} from '@/lib/supabase';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

type Props = {
  open: boolean;
  onClose: () => void;
  book: Book | null;
  onIssued: () => void;
};

type MemberRow = { id: string; name: string; phone: string | null; status: string };

export function MemberPickerDialog({ open, onClose, book, onIssued }: Props) {
  const [search, setSearch] = useState('');
  const [members, setMembers] = useState<{ id: string; name: string; phone: string | null; status: string }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [issuing, setIssuing] = useState(false);

  useEffect(() => {
    if (!open) {
      setSearch('');
      setSelected(null);
      return;
    }
    setLoading(true);
    getSupabase()
      .from('members')
      .select('id, name, phone, status')
      .eq('status', 'সক্রিয়')
      .order('name')
      .then((res: { data: MemberRow[] | null; error: { message: string } | null }) => {
        if (res.error) toast.error('সদস্য তালিকা লোড করা যায়নি');
        setMembers(res.data || []);
        setLoading(false);
      });
  }, [open]);

  const filtered = members.filter(
    (m) => !search.trim() || m.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + LOAN_DAYS);

  const handleIssue = async () => {
    if (!book || !selected) return;
    setIssuing(true);
    const supabase = getSupabase();
    const { error: loanError } = await supabase.from('loans').insert({
      book_id: book.id,
      member_id: selected,
      due_at: dueAt.toISOString(),
    });
    if (loanError) {
      toast.error('বই ইস্যু করা যায়নি');
      setIssuing(false);
      return;
    }
    const { error: updateError } = await supabase
      .from('books')
      .update({ available_copies: book.available_copies - 1 })
      .eq('id', book.id);
    setIssuing(false);
    if (updateError) {
      toast.error('কপির সংখ্যা হালনাগাদ করা যায়নি');
      return;
    }
    toast.success(`"${book.title}" ইস্যু করা হয়েছে — ফেরতের তারিখ ${formatDateBn(dueAt.toISOString())}`);
    onClose();
    onIssued();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>বই ইস্যু করুন</DialogTitle>
          <DialogDescription>
            {book && <>“{book.title}” — কোন সদস্যকে দেওয়া হবে? ফেরতের সময় {LOAN_DAYS.toLocaleString('bn-BD')} দিন।</>}
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : members.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            কোনো সক্রিয় সদস্য নেই। আগে সদস্য যোগ করুন।
          </p>
        ) : (
          <>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="সদস্যের নাম খুনুন…"
            />
            <div className="max-h-60 space-y-1 overflow-y-auto rounded-lg border border-border/70 p-1">
              {filtered.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m.id)}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${selected === m.id ? 'bg-primary/10 ring-1 ring-primary' : 'hover:bg-accent'}`}
                >
                  <span>
                    <span className="block font-medium">{m.name}</span>
                    {m.phone && <span className="block text-xs text-muted-foreground">{m.phone}</span>}
                  </span>
                  {selected === m.id && <Badge>নির্বাচিত</Badge>}
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">মেলে নি</p>
              )}
            </div>
          </>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>বাতিল</Button>
          <Button onClick={handleIssue} disabled={!selected || issuing}>
            {issuing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            ইস্যু করুন
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
