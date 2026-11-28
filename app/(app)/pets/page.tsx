'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { Pet } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Search, PawPrint, Loader2, Heart, ArrowUpRight } from 'lucide-react';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), { ssr: false });

export default function PetsPage() {
  const { user, loading } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [busy, setBusy] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { if (!loading) setBusy(false); return; }
    createClient().from('pets').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data, error: err }) => { if (err) setError(err.message); setPets((data ?? []) as Pet[]); setBusy(false); });
  }, [user, loading]);

  const visible = pets.filter(p => (p.name + ' ' + p.species + ' ' + (p.breed ?? '')).toLowerCase().includes(search.toLowerCase()));

  return <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
    <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="text-sm text-muted-foreground">Your companions</p><h1 className="font-display text-3xl font-bold">My PetDex</h1><p className="text-muted-foreground mt-1">{pets.length} {pets.length === 1 ? 'pet' : 'pets'} in your collection</p></div><Button asChild><Link href="/create"><Plus className="h-4 w-4 mr-2" /> Add a pet</Link></Button></div>
    <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, species or breed..." className="pl-9" /></div>
    {error && <p className="text-sm text-destructive">{error}</p>}
    {busy ? <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div> : visible.length ? <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{visible.map(pet => <Card key={pet.id} className="overflow-hidden group"><div className="h-64 bg-gradient-to-b from-sky-100 to-emerald-100 relative"><Pet3D species={pet.species} appearance={pet.appearance} mood="idle" interactive className="h-full w-full" /><span className="absolute top-3 right-3 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-slate-700">Lv. {pet.level}</span></div><CardContent className="p-5"><div className="flex items-start justify-between gap-2"><div><h2 className="font-display text-xl font-bold">{pet.name}</h2><p className="text-sm text-muted-foreground capitalize">{pet.breed || pet.species.replace('_',' ')}</p></div><Heart className={pet.is_favorite ? 'h-5 w-5 fill-rose-500 text-rose-500' : 'h-5 w-5 text-muted-foreground'} /></div><div className="grid grid-cols-3 gap-2 mt-4 text-center">{[['Happy',pet.happiness],['Energy',pet.energy],['Hunger',pet.hunger]].map(([label,val]) => <div key={label as string} className="rounded-lg bg-muted/60 p-2"><p className="text-[10px] text-muted-foreground">{label}</p><p className="font-semibold text-sm">{val}%</p></div>)}</div><Button className="w-full mt-4" variant="outline" asChild><Link href="/world">Visit in 3D world <ArrowUpRight className="h-4 w-4 ml-2" /></Link></Button></CardContent></Card>)}</div> : <Card><CardContent className="py-16 text-center"><PawPrint className="h-10 w-10 text-primary mx-auto" /><h2 className="font-display text-xl font-bold mt-4">{search ? 'No pets match your search' : 'No pets yet'}</h2><p className="text-sm text-muted-foreground mt-1">{search ? 'Try another name or species.' : 'Create a profile and bring your companion to life.'}</p>{!search && <Button asChild className="mt-5"><Link href="/create"><Plus className="h-4 w-4 mr-2" /> Create pet</Link></Button>}</CardContent></Card>}
  </div>;
}
