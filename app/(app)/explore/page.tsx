'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { Pet } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heart, Search, Loader2, PawPrint } from 'lucide-react';
import { toast } from 'sonner';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), { ssr: false });

export default function ExplorePage() {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [liked, setLiked] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.from('pets').select('*').eq('is_public', true).order('created_at', { ascending: false }).limit(60)
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        setPets((data ?? []) as Pet[]);
        setBusy(false);
      });
  }, []);

  useEffect(() => {
    if (!user) return;
    createClient().from('pet_likes').select('pet_id').eq('user_id', user.id)
      .then(({ data }) => setLiked((data ?? []).map(row => row.pet_id)));
  }, [user]);

  const toggleLike = async (petId: string) => {
    if (!user) { toast.error('Log in to like pets.'); return; }
    const supabase = createClient();
    if (liked.includes(petId)) {
      const { error } = await supabase.from('pet_likes').delete().eq('pet_id', petId).eq('user_id', user.id);
      if (error) toast.error(error.message); else setLiked(current => current.filter(id => id !== petId));
    } else {
      const { error } = await supabase.from('pet_likes').insert({ pet_id: petId, user_id: user.id });
      if (error) toast.error(error.message); else setLiked(current => [...current, petId]);
    }
  };

  const filtered = pets.filter(p => (p.name + ' ' + p.species + ' ' + (p.breed ?? '')).toLowerCase().includes(query.toLowerCase()));

  return <div className="max-w-7xl mx-auto px-4 py-8 space-y-6"><div><p className="text-sm text-muted-foreground">Meet the community</p><h1 className="font-display text-3xl font-bold">Explore PetDex</h1><p className="text-muted-foreground mt-1">Discover pets recreated by their people.</p></div><div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Find a pet..." value={query} onChange={e => setQuery(e.target.value)} /></div>
    {busy ? <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div> : filtered.length ? <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{filtered.map(p => <Card key={p.id} className="overflow-hidden"><div className="h-64 bg-gradient-to-b from-sky-100 to-emerald-100"><Pet3D species={p.species} appearance={p.appearance} className="h-full w-full" /></div><CardContent className="p-4"><div className="flex justify-between items-start gap-3"><div><h2 className="font-display font-bold text-lg">{p.name}</h2><p className="text-xs text-muted-foreground capitalize">{p.breed || p.species.replace('_',' ')} · Level {p.level}</p></div><Button size="icon" variant="ghost" aria-label="Like pet" onClick={() => toggleLike(p.id)}><Heart className={'h-5 w-5 '+(liked.includes(p.id) ? 'fill-rose-500 text-rose-500' : '')} /></Button></div>{p.description && <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{p.description}</p>}</CardContent></Card>)}</div> : <Card><CardContent className="py-16 text-center"><PawPrint className="h-10 w-10 text-primary mx-auto" /><h2 className="font-display text-xl font-bold mt-4">No public pets yet</h2><p className="text-sm text-muted-foreground mt-1">When owners share their pets publicly, they will appear here.</p></CardContent></Card>}
  </div>;
}
