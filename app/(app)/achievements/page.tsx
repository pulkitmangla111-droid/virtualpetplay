'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Trophy, LockKeyhole, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

type AchievementRow = { key: string; title: string; description: string; icon: string; xp_reward: number; sort_order: number };
export default function AchievementsPage() {
  const { user } = useAuth();
  const [all, setAll] = useState<AchievementRow[]>([]);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    if (!user) { setBusy(false); return; }
    const supabase = createClient();
    Promise.all([
      supabase.from('achievements').select('*').order('sort_order'),
      supabase.from('user_achievements').select('achievement_key').eq('user_id', user.id)
    ]).then(([catalog, earned]) => {
      if (catalog.error) toast.error(catalog.error.message);
      setAll((catalog.data ?? []) as AchievementRow[]);
      setUnlocked((earned.data ?? []).map(row => row.achievement_key));
      setBusy(false);
    });
  }, [user]);
  if (busy) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  const count = unlocked.length;
  return <div className="max-w-5xl mx-auto px-4 py-8 space-y-6"><div><p className="text-sm text-muted-foreground">Little wins add up</p><h1 className="font-display text-3xl font-bold">Achievements</h1><p className="text-muted-foreground mt-1">Earn badges by caring for your pets and being part of the community.</p></div><Card><CardContent className="p-5 flex items-center gap-4"><div className="h-14 w-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center"><Trophy className="h-7 w-7" /></div><div className="flex-1"><div className="flex justify-between text-sm font-semibold"><span>Your collection</span><span>{count}/{all.length}</span></div><Progress value={all.length ? count / all.length * 100 : 0} className="mt-2 h-2.5" /><p className="text-xs text-muted-foreground mt-1">{all.length ? Math.round(count / all.length * 100) : 0}% completed</p></div></CardContent></Card><div className="grid sm:grid-cols-2 gap-4">{all.map(a => { const done = unlocked.includes(a.key); return <Card key={a.key} className={done ? 'border-amber-300 bg-amber-50/40' : ''}><CardContent className="p-5 flex gap-4"><div className={'h-12 w-12 shrink-0 rounded-xl flex items-center justify-center '+(done ? 'bg-amber-100 text-amber-700' : 'bg-muted text-muted-foreground')}>{done ? <Trophy className="h-6 w-6" /> : <LockKeyhole className="h-5 w-5" />}</div><div className="min-w-0"><div className="flex items-center gap-2"><h2 className="font-display font-bold">{a.title}</h2>{done && <Sparkles className="h-4 w-4 text-amber-500" />}</div><p className="text-sm text-muted-foreground mt-1">{a.description}</p><p className="text-xs font-semibold text-primary mt-2">+{a.xp_reward} XP {done ? '· Unlocked' : '· Locked'}</p></div></CardContent></Card>; })}</div></div>;
}
