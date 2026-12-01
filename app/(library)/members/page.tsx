'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Search, Plus, Pencil, Trash2, Loader2, UserRound, Phone, MapPin } from 'lucide-react';
import {
  getSupabase, MEMBERSHIP_TYPES, MEMBER_STATUSES, STATUS_COLORS, MEMBERSHIP_COLORS, formatDateBn,
  type Member, type MemberInsert,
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

type MemberForm = {
  name: string;
  phone: string;
  email: string;
  address: string;
  membership_type: string;
  status: string;
};

const emptyForm: MemberForm = {
  name: '', phone: '', email: '', address: '',
  membership_type: 'সাধারণ', status: 'সক্রিয়',
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loans, setLoans] = useState<{ member_id: string; returned_at: string | null }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [form, setForm] = useState<MemberForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const [membersRes, loansRes] = await Promise.all([
      supabase.from('members').select('*').order('created_at', { ascending: false }),
      supabase.from('loans').select('member_id, returned_at'),
    ]);
    if (membersRes.error) toast.error('সদস্য তালিকা লোড করা যায়নি');
    setMembers(membersRes.data || []);
    setLoans(loansRes.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const loanCount = useMemo(() => {
    const map: Record<string, { total: number; active: number }> = {};
    for (const l of loans) {
      if (!map[l.member_id]) map[l.member_id] = { total: 0, active: 0 };
      map[l.member_id].total += 1;
      if (!l.returned_at) map[l.member_id].active += 1;
    }
    return map;
  }, [loans]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || (m.phone || '').includes(q)
    );
  }, [members, search]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (m: Member) => {
    setEditing(m);
    setForm({
      name: m.name, phone: m.phone || '', email: m.email || '', address: m.address || '',
      membership_type: m.membership_type, status: m.status,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('সদস্যের নাম দিন');
      return;
    }
    setSaving(true);
    const supabase = getSupabase();
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      membership_type: form.membership_type,
      status: form.status,
    };
    const { error } = editing
      ? await supabase.from('members').update(payload as MemberInsert).eq('id', editing.id)
      : await supabase.from('members').insert(payload as MemberInsert);
    setSaving(false);
    if (error) {
      toast.error('সংরক্ষণ করা যায়নি');
      return;
    }
    toast.success(editing ? 'সদস্যের তথ্য হালনাগাদ হয়েছে' : 'নতুন সদস্য যোগ হয়েছে');
    setDialogOpen(false);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const active = loanCount[deleteTarget.id]?.active || 0;
    if (active > 0) {
      toast.error('এই সদস্যের কাছে ধারে বই আছে, আগে ফেরত নিন');
      setDeleteTarget(null);
      return;
    }
    const { error } = await getSupabase().from('members').delete().eq('id', deleteTarget.id);
    if (error) {
      toast.error('মুছে ফেলা যায়নি');
    } else {
      toast.success('সদস্যকে মুছে ফেলা হয়েছে');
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
          <h1 className="text-2xl font-bold tracking-tight">সদস্যবৃন্দ</h1>
          <p className="text-sm text-muted-foreground">
            {members.length.toLocaleString('bn-BD')} জন সদস্য
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="mr-2 h-4 w-4" />নতুন সদস্য
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="নাম বা ফোন নম্বর খুনুন…"
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <UserRound className="h-10 w-10 text-muted-foreground/50" />
            <p className="text-muted-foreground">কোনো সদস্য পাওয়া যায়নি</p>
            <Button variant="outline" size="sm" onClick={openAdd}>
              <Plus className="mr-1 h-4 w-4" />সদস্য যোগ করুন
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => {
            const counts = loanCount[m.id] || { total: 0, active: 0 };
            return (
              <Card key={m.id} className="border-border/70 shadow-sm transition-all hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                      {m.name.trim().charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{m.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        যোগদান: {formatDateBn(m.joined_at)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge variant="outline" className={MEMBERSHIP_COLORS[m.membership_type] || ''}>
                          {m.membership_type}
                        </Badge>
                        <Badge variant="outline" className={STATUS_COLORS[m.status] || ''}>
                          {m.status}
                        </Badge>
                        {counts.active > 0 && (
                          <Badge className="border-blue-200 bg-blue-50 text-blue-700" variant="outline">
                            ধারে: {counts.active.toLocaleString('bn-BD')}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-1 text-sm text-muted-foreground">
                    {m.phone && (
                      <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{m.phone}</p>
                    )}
                    {m.address && (
                      <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /><span className="truncate">{m.address}</span></p>
                    )}
                    <p className="text-xs">মোট বই পড়েছেন: {counts.total.toLocaleString('bn-BD')} টি</p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(m)}>
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />সম্পাদনা
                    </Button>
                    <Button
                      variant="outline" size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(m)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'সদস্যের তথ্য সম্পাদনা' : 'নতুন সদস্য যোগ করুন'}</DialogTitle>
            <DialogDescription>সদস্যের বিবরণ পূরণ করুন</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="name">নাম *</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="সদস্যের পুরো নাম" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="phone">ফোন</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">ইমেইল</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>সদস্যপদ</Label>
                <Select value={form.membership_type} onValueChange={(v) => setForm({ ...form, membership_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MEMBERSHIP_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>অবস্থা</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MEMBER_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">ঠিকানা</Label>
              <Textarea id="address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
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
            <AlertDialogTitle>সদস্যকে মুছে ফেলবেন?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name} — এই সদস্যের তথ্য স্থায়ীভাবে মুছে যাবে।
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
    </div>
  );
}
