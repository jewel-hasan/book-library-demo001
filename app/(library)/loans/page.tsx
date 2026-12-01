'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { Plus, Undo2, Loader2, Repeat, Ban } from 'lucide-react';
import {
  getSupabase, LOAN_DAYS, FINE_PER_DAY, FINE_CAP, calcFine, formatDateBn,
  type Loan, type LoanReturnUpdate,
} from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { IssueBookFlow } from '@/components/issue-book-flow';

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'active' | 'returned' | 'overdue'>('active');
  const [issueOpen, setIssueOpen] = useState(false);
  const [returnTarget, setReturnTarget] = useState<Loan | null>(null);
  const [fineOverride, setFineOverride] = useState<string>('');
  const [returning, setReturning] = useState(false);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('loans')
      .select('*, books(title, author, cover_color), members(name, phone)')
      .order('issued_at', { ascending: false });
    if (error) toast.error('তথ্য লোড করা যায়নি');
    setLoans(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const now = new Date();
  const active = loans.filter((l) => !l.returned_at);
  const overdue = active.filter((l) => new Date(l.due_at) < now);
  const returned = loans.filter((l) => !!l.returned_at);

  const shown = tab === 'active' ? active : tab === 'overdue' ? overdue : returned;

  const overdueFine = useMemo(
    () => overdue.reduce((s, l) => s + calcFine(l.due_at), 0),
    [overdue]
  );

  const openReturn = (loan: Loan) => {
    setReturnTarget(loan);
    setFineOverride(String(calcFine(loan.due_at)));
  };

  const handleReturn = async () => {
    if (!returnTarget) return;
    setReturning(true);
    const supabase = getSupabase();
    const nowIso = new Date().toISOString();
    const { error: loanError } = await supabase
      .from('loans')
      .update({ returned_at: nowIso, fine: parseFloat(fineOverride) || 0 } as LoanReturnUpdate)
      .eq('id', returnTarget.id);
    if (loanError) {
      toast.error('ফেরত নিতে ব্যর্থ');
      setReturning(false);
      return;
    }
    if (returnTarget.books) {
      const { data: book } = await supabase
        .from('books').select('available_copies, total_copies').eq('id', returnTarget.book_id).maybeSingle();
      if (book && book.available_copies < book.total_copies) {
        await supabase
          .from('books')
          .update({ available_copies: book.available_copies + 1 })
          .eq('id', returnTarget.book_id);
      }
    }
    setReturning(false);
    toast.success('বই ফেরত নেওয়া হয়েছে');
    setReturnTarget(null);
    load();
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
          <h1 className="text-2xl font-bold tracking-tight">বই বিতরণ</h1>
          <p className="text-sm text-muted-foreground">
            {active.length.toLocaleString('bn-BD')} টি বই বর্তমানে ধারে আছে
            {overdue.length > 0 && ` · ${overdue.length.toLocaleString('bn-BD')} টি সময়োত্তীর্ণ`}
          </p>
        </div>
        <Button onClick={() => setIssueOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />নতুন বই ইস্যু
        </Button>
      </div>

      {overdue.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 p-4 text-sm text-red-800">
            <Ban className="h-5 w-5 shrink-0" />
            <span>
              {overdue.length.toLocaleString('bn-BD')} টি বই সময়োত্তীর্ণ — মোট জরিমানা প্রায়{' '}
              <strong>৳ {overdueFine.toLocaleString('bn-BD')}</strong> (দিনে ৳{FINE_PER_DAY.toLocaleString('bn-BD')}, সর্বোচ্চ ৳{FINE_CAP.toLocaleString('bn-BD')})
            </span>
          </CardContent>
        </Card>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="active">চলমান ({active.length.toLocaleString('bn-BD')})</TabsTrigger>
          <TabsTrigger value="overdue">সময়োত্তীর্ণ ({overdue.length.toLocaleString('bn-BD')})</TabsTrigger>
          <TabsTrigger value="returned">ফেরত প্রাপ্ত ({returned.length.toLocaleString('bn-BD')})</TabsTrigger>
        </TabsList>
      </Tabs>

      {shown.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <Repeat className="h-10 w-10 text-muted-foreground/50" />
            <p className="text-muted-foreground">এখানে কোনো রেকর্ড নেই</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border/70 bg-muted/50 text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">বই</th>
                  <th className="px-4 py-3 font-medium">সদস্য</th>
                  <th className="px-4 py-3 font-medium">ইস্যুর তারিখ</th>
                  <th className="px-4 py-3 font-medium">ফেরতের তারিখ</th>
                  <th className="px-4 py-3 font-medium">অবস্থা</th>
                  <th className="px-4 py-3 font-medium text-right">কার্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {shown.map((loan) => {
                  const isOverdue = !loan.returned_at && new Date(loan.due_at) < now;
                  const fine = calcFine(loan.due_at, loan.returned_at);
                  return (
                    <tr key={loan.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-8 w-6 shrink-0 rounded-sm shadow-sm"
                            style={{ backgroundColor: loan.books?.cover_color || '#0F766E' }}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{loan.books?.title || 'অজানা বই'}</p>
                            <p className="truncate text-xs text-muted-foreground">{loan.books?.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{loan.members?.name || '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDateBn(loan.issued_at)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDateBn(loan.due_at)}</td>
                      <td className="px-4 py-3">
                        {loan.returned_at ? (
                          <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-800">
                            ফেরত: {formatDateBn(loan.returned_at)}
                          </Badge>
                        ) : isOverdue ? (
                          <Badge variant="destructive">সময়োত্তীর্ণ · ৳{fine.toLocaleString('bn-BD')}</Badge>
                        ) : (
                          <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">চলমান</Badge>
                        )}
                        {loan.returned_at && fine > 0 && (
                          <span className="ml-1 text-xs text-red-600">৳{fine.toLocaleString('bn-BD')} জরিমানা</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!loan.returned_at && (
                          <Button size="sm" variant={isOverdue ? 'destructive' : 'outline'} onClick={() => openReturn(loan)}>
                            <Undo2 className="mr-1.5 h-3.5 w-3.5" />ফেরত
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <IssueBookFlow open={issueOpen} onClose={() => setIssueOpen(false)} onIssued={load} />

      <Dialog open={!!returnTarget} onOpenChange={(o) => !o && setReturnTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>বই ফেরত নিন</DialogTitle>
            <DialogDescription>
              {returnTarget?.books?.title} — {returnTarget?.members?.name}
              <br />
              ফেরতের নির্ধারিত তারিখ: {returnTarget && formatDateBn(returnTarget.due_at)}
            </DialogDescription>
          </DialogHeader>
          {returnTarget && calcFine(returnTarget.due_at) > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              সময়োত্তীর্ণ — জরিমানা ৳ {calcFine(returnTarget.due_at).toLocaleString('bn-BD')}
              <span className="block text-xs"> (দিনে ৳{FINE_PER_DAY.toLocaleString('bn-BD')}, সর্বোচ্চ ৳{FINE_CAP.toLocaleString('bn-BD')})</span>
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="fine">প্রাপ্য জরিমানা (৳)</Label>
            <Input id="fine" type="number" min={0} value={fineOverride} onChange={(e) => setFineOverride(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReturnTarget(null)}>বাতিল</Button>
            <Button onClick={handleReturn} disabled={returning}>
              {returning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              ফেরত নিন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
