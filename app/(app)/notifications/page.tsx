'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { AppNotification } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckCheck, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [busy, setBusy] = useState(true);
  const load = async () => {
    if (!user) { setBusy(false); return; }
    const { data, error } = await createClient().from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(100);
    if (error) toast.error(error.message);
    setItems((data ?? []) as AppNotification[]);
    setBusy(false);
  };
  useEffect(() => { load(); }, [user]);
  const markAll = async () => {
    if (!user) return;
    const { error } = await createClient().from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
    if (error) toast.error(error.message); else setItems(current => current.map(n => ({ ...n, is_read: true })));
  };
  const markOne = async (id: string) => {
    await createClient().from('notifications').update({ is_read: true }).eq('id', id);
    setItems(current => current.map(n => n.id === id ? { ...n, is_read: true } : n));
  };
  if (busy) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  return <div className="max-w-3xl mx-auto px-4 py-8 space-y-5"><div className="flex justify-between items-end gap-3"><div><p className="text-sm text-muted-foreground">What is happening in your PetDex</p><h1 className="font-display text-3xl font-bold">Notifications</h1></div><Button variant="outline" size="sm" onClick={markAll}><CheckCheck className="h-4 w-4 mr-2" /> Mark all read</Button></div>{items.length ? <div className="space-y-2">{items.map(n => <Card key={n.id} className={!n.is_read ? 'border-primary/30 bg-primary/[0.03]' : ''}><CardContent className="p-4 flex items-start gap-3"><div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Bell className="h-5 w-5" /></div><div className="flex-1 min-w-0"><p className="font-semibold text-sm">{n.title}</p>{n.body && <p className="text-sm text-muted-foreground mt-1">{n.body}</p>}<p className="text-xs text-muted-foreground mt-2">{new Date(n.created_at).toLocaleString()}</p>{n.link && <Link href={n.link} onClick={() => markOne(n.id)} className="text-xs text-primary font-semibold inline-block mt-2">Open</Link>}</div>{!n.is_read && <Button variant="ghost" size="sm" onClick={() => markOne(n.id)}>Mark read</Button>}</CardContent></Card>)}</div> : <Card><CardContent className="py-16 text-center"><Sparkles className="h-10 w-10 mx-auto text-primary" /><h2 className="font-display text-xl font-bold mt-4">All caught up</h2><p className="text-sm text-muted-foreground mt-1">Your new likes, comments and achievements will show up here.</p></CardContent></Card>}</div>;
}
