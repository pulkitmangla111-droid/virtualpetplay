'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { Pet } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Heart, Plus, ArrowUpRight, Sparkles, PawPrint, Trophy, Loader2 } from 'lucide-react';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), { ssr: false });

export default function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { if (!loading) setBusy(false); return; }
    const supabase = createClient();
    supabase.from('pets').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        setPets((data ?? []) as Pet[]);
        setBusy(false);
      });
  }, [user, loading]);

  const featured = pets[0];
  const average = pets.length ? Math.round(pets.reduce((n, p) => n + p.happiness, 0) / pets.length) : 0;

  if (loading || busy) return <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Your little universe</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Welcome back{profile?.display_name ? ', ' + profile.display_name : ''}.</h1>
          <p className="text-muted-foreground mt-1">Every great adventure starts with a pawprint.</p>
        </div>
        <Button asChild><Link href="/create"><Plus className="h-4 w-4 mr-2" /> Create a pet</Link></Button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 text-amber-900 p-4 text-sm">Could not load your pets: {error}. Check that Supabase is connected and the PetDex migrations are applied.</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Your pets', value: pets.length, icon: PawPrint },
          { label: 'Average happiness', value: pets.length ? average + '%' : '—', icon: Heart },
          { label: 'Total levels', value: pets.reduce((n,p) => n + p.level, 0), icon: Trophy },
          { label: 'World status', value: 'Ready to play', icon: Sparkles },
        ].map((stat) => <Card key={stat.label}><CardContent className="p-4 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><stat.icon className="h-5 w-5" /></div><div><p className="text-xs text-muted-foreground">{stat.label}</p><p className="font-display text-xl font-bold">{stat.value}</p></div></CardContent></Card>)}
      </div>

      {featured ? (
        <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-5">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div><p className="text-xs uppercase tracking-widest text-primary font-semibold">Your featured companion</p><CardTitle className="font-display text-2xl mt-1">{featured.name}</CardTitle></div>
              <span className="text-xs rounded-full bg-primary/10 text-primary px-3 py-1">Level {featured.level}</span>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] rounded-2xl bg-gradient-to-b from-sky-100 to-emerald-100 overflow-hidden">
                <Pet3D species={featured.species} appearance={featured.appearance} mood="happy" interactive className="h-full w-full" />
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {([['Happiness',featured.happiness],['Energy',featured.energy],['Hunger',featured.hunger]] as const).map(([label,value]) => <div key={label}><div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">{label}</span><b>{value}%</b></div><Progress value={value} className="h-2" /></div>)}
              </div>
              <div className="flex flex-wrap gap-2 mt-5"><Button asChild><Link href="/world">Enter pet world <ArrowUpRight className="h-4 w-4 ml-2" /></Link></Button><Button variant="outline" asChild><Link href="/pets">View pet profile</Link></Button></div>
            </CardContent>
          </Card>
          <div className="space-y-5">
            <Card><CardHeader><CardTitle className="font-display">Your collection</CardTitle></CardHeader><CardContent className="space-y-3">
              {pets.slice(0,4).map((pet) => <Link href="/pets" key={pet.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-accent/60 transition-colors"><div className="w-14 h-14 rounded-xl bg-muted overflow-hidden"><Pet3D species={pet.species} appearance={pet.appearance} className="w-full h-full" /></div><div className="min-w-0 flex-1"><p className="font-semibold truncate">{pet.name}</p><p className="text-xs text-muted-foreground capitalize">{pet.species.replace('_',' ')} · Level {pet.level}</p></div><ArrowUpRight className="h-4 w-4 text-muted-foreground" /></Link>)}
              <Button variant="ghost" className="w-full" asChild><Link href="/pets">See all pets</Link></Button>
            </CardContent></Card>
            <Card className="bg-primary text-primary-foreground border-0"><CardContent className="p-6"><Sparkles className="h-7 w-7 mb-3" /><h2 className="font-display text-xl font-bold">A world made for them</h2><p className="text-sm text-primary-foreground/80 mt-2">Explore cozy places, care for your companion and build your friendship one little moment at a time.</p><Button variant="secondary" className="mt-4" asChild><Link href="/world">Explore the world</Link></Button></CardContent></Card>
          </div>
        </div>
      ) : (
        <Card><CardContent className="py-16 text-center"><div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center"><PawPrint className="h-8 w-8" /></div><h2 className="font-display text-2xl font-bold mt-5">Your PetDex is waiting</h2><p className="text-muted-foreground max-w-md mx-auto mt-2">Create your first pet profile, choose their look and bring them into a 3D world.</p><Button className="mt-6" asChild><Link href="/create"><Plus className="h-4 w-4 mr-2" /> Create your first pet</Link></Button></CardContent></Card>
      )}
    </div>
  );
}
