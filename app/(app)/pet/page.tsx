'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { Pet } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2, ArrowLeft, Heart, Globe2, Lock, Trash2, Gamepad2, Palette } from 'lucide-react';
import { toast } from 'sonner';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), { ssr: false });

export default function PetProfilePage() {
  const [id, setId] = useState('');
  const router = useRouter();
  const { user } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const petId = new URLSearchParams(window.location.search).get('id') ?? '';
    setId(petId);
    if (!petId) setBusy(false);
  }, []);

  useEffect(() => {
    if (!id) return;
    createClient().from('pets').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (error) toast.error(error.message);
      setPet(data as Pet | null);
      setBusy(false);
    });
  }, [id]);

  const updatePet = async (patch: Partial<Pet>) => {
    if (!pet || !user) return;
    setSaving(true);
    const { data, error } = await createClient().from('pets').update(patch).eq('id', pet.id).eq('user_id', user.id).select('*').single();
    if (error) toast.error(error.message); else { setPet(data as Pet); toast.success('Pet profile updated.'); }
    setSaving(false);
  };

  const removePet = async () => {
    if (!pet || !user || !window.confirm('Delete ' + pet.name + ' from your PetDex? This cannot be undone.')) return;
    setSaving(true);
    const { error } = await createClient().from('pets').delete().eq('id', pet.id).eq('user_id', user.id);
    if (error) { toast.error(error.message); setSaving(false); return; }
    toast.success('Pet deleted.'); router.push('/pets');
  };

  if (!id && !busy) return <div className="max-w-xl mx-auto px-4 py-20 text-center"><h1 className="font-display text-2xl font-bold">Pet not found</h1><p className="text-muted-foreground mt-2">No pet was selected.</p><Button asChild className="mt-5"><Link href="/pets">Back to My PetDex</Link></Button></div>;
  if (busy) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;
  if (!pet) return <div className="max-w-xl mx-auto px-4 py-20 text-center"><h1 className="font-display text-2xl font-bold">Pet not found</h1><p className="text-muted-foreground mt-2">This pet may be private or no longer available.</p><Button asChild className="mt-5"><Link href="/pets">Back to My PetDex</Link></Button></div>;

  const isOwner = user?.id === pet.user_id;
  return <div className="max-w-6xl mx-auto px-4 py-8 space-y-5"><Button variant="ghost" asChild><Link href="/pets"><ArrowLeft className="h-4 w-4 mr-2" /> Back to My PetDex</Link></Button><div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-5"><Card className="overflow-hidden"><div className="h-[420px] bg-gradient-to-b from-sky-100 via-emerald-50 to-emerald-100"><Pet3D species={pet.species} appearance={pet.appearance} mood="happy" interactive className="h-full w-full" /></div><CardContent className="p-5"><div className="flex items-start justify-between gap-3"><div><h1 className="font-display text-3xl font-bold">{pet.name}</h1><p className="text-muted-foreground capitalize">{pet.breed || pet.species.replace('_',' ')} · Level {pet.level}</p></div><span className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">{pet.is_public ? 'Public profile' : 'Private profile'}</span></div>{pet.description && <p className="text-sm mt-4 leading-relaxed">{pet.description}</p>}{pet.personality && <p className="text-sm text-muted-foreground mt-2">Personality: {pet.personality}</p>}{pet.traits && <p className="text-sm text-muted-foreground mt-2">Special traits: {pet.traits}</p>}</CardContent></Card><div className="space-y-5"><Card><CardHeader><CardTitle className="font-display">Pet status</CardTitle></CardHeader><CardContent className="space-y-4">{([['Happiness',pet.happiness],['Energy',pet.energy],['Hunger',pet.hunger],['Friendship',Math.min(100,pet.friendship)]] as const).map(([label,value]) => <div key={label}><div className="flex justify-between text-sm mb-1"><span className="text-muted-foreground">{label}</span><b>{value}%</b></div><Progress value={value} className="h-2" /></div>)}<div className="pt-2 text-sm text-muted-foreground">Experience: {pet.xp} XP · Level {pet.level}</div></CardContent></Card><Card><CardContent className="p-5 space-y-3"><Button asChild className="w-full"><Link href="/world"><Gamepad2 className="h-4 w-4 mr-2" /> Visit the 3D world</Link></Button>{isOwner && <><Button variant="outline" asChild className="w-full"><Link href="/studio"><Palette className="h-4 w-4 mr-2" /> Customize appearance</Link></Button><Button variant="outline" className="w-full" disabled={saving} onClick={() => updatePet({ is_favorite: !pet.is_favorite })}><Heart className={'h-4 w-4 mr-2 '+(pet.is_favorite ? 'fill-rose-500 text-rose-500' : '')} /> {pet.is_favorite ? 'Remove favorite' : 'Add to favorites'}</Button><Button variant="outline" className="w-full" disabled={saving} onClick={() => updatePet({ is_public: !pet.is_public })}>{pet.is_public ? <Lock className="h-4 w-4 mr-2" /> : <Globe2 className="h-4 w-4 mr-2" />}{pet.is_public ? 'Make profile private' : 'Share publicly'}</Button><Button variant="ghost" className="w-full text-destructive hover:text-destructive" disabled={saving} onClick={removePet}><Trash2 className="h-4 w-4 mr-2" /> Delete pet</Button></>}</CardContent></Card></div></div></div>;
}
