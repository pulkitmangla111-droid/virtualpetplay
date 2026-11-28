'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { Pet, PetAppearance } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Palette, Save, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), { ssr: false });
const SWATCHES = ['#C68B59','#8A5A33','#F2E9DF','#252525','#D9B38C','#6B7280','#B7C6D9','#D98B9B','#E7C65A','#8CBF9F','#A78BFA','#FFFFFF'];

export default function StudioPage() {
  const { user, loading } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [appearance, setAppearance] = useState<PetAppearance | null>(null);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [presetName, setPresetName] = useState('My new look');

  useEffect(() => {
    if (!user) { if (!loading) setBusy(false); return; }
    createClient().from('pets').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        const list = (data ?? []) as Pet[];
        setPets(list); setSelectedId(list[0]?.id ?? ''); setAppearance(list[0]?.appearance ?? null); setBusy(false);
      });
  }, [user, loading]);

  const selected = useMemo(() => pets.find(p => p.id === selectedId), [pets, selectedId]);
  const changePet = (id: string) => { setSelectedId(id); setAppearance(pets.find(p => p.id === id)?.appearance ?? null); };

  const update = (patch: Partial<PetAppearance>) => setAppearance(current => current ? ({ ...current, ...patch }) : current);

  const save = async () => {
    if (!selected || !appearance || !user) return;
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from('pets').update({ appearance }).eq('id', selected.id).eq('user_id', user.id);
    if (error) toast.error(error.message);
    else {
      await supabase.from('pet_customizations').insert({ pet_id: selected.id, user_id: user.id, name: presetName.trim() || 'Custom look', appearance });
      setPets(current => current.map(p => p.id === selected.id ? { ...p, appearance } : p));
      toast.success(selected.name + "'s look has been saved!");
    }
    setSaving(false);
  };

  if (busy) return <div className="min-h-[50vh] flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  return <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
    <div><p className="text-sm text-muted-foreground">Make them unmistakably them</p><h1 className="font-display text-3xl font-bold">Customization Studio</h1><p className="text-muted-foreground mt-1">Adjust their coat, eyes, markings and accessories. Rotate the 3D preview to inspect every angle.</p></div>
    {!pets.length ? <Card><CardContent className="py-16 text-center"><Palette className="h-10 w-10 mx-auto text-primary" /><h2 className="font-display text-xl font-bold mt-4">Create a pet first</h2><p className="text-sm text-muted-foreground mt-1">Your companions will appear here for customization.</p></CardContent></Card> : selected && appearance && <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
      <Card className="overflow-hidden"><CardHeader><CardTitle className="font-display">Live 3D preview</CardTitle><Select value={selectedId} onValueChange={changePet}><SelectTrigger><SelectValue placeholder="Choose a pet" /></SelectTrigger><SelectContent>{pets.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></CardHeader><CardContent><div className="h-[420px] rounded-2xl bg-gradient-to-b from-sky-100 via-emerald-50 to-emerald-100"><Pet3D species={selected.species} appearance={appearance} mood="happy" interactive className="h-full w-full" /></div><p className="text-xs text-muted-foreground text-center mt-3">Drag to rotate · Scroll to zoom · Tap your pet to make them jump</p></CardContent></Card>
      <Card><CardHeader><CardTitle className="font-display flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> Appearance controls</CardTitle></CardHeader><CardContent className="space-y-5">
        <div className="space-y-2"><Label>Coat colour</Label><div className="grid grid-cols-6 gap-2">{SWATCHES.map(c => <button key={c} aria-label={'Set coat colour '+c} onClick={() => update({ bodyColor:c })} className={'h-9 rounded-lg border-2 '+(appearance.bodyColor === c ? 'border-primary ring-2 ring-primary/20' : 'border-border')} style={{backgroundColor:c}} />)}</div><div className="flex items-center gap-3"><Input type="color" value={appearance.bodyColor} onChange={e => update({bodyColor:e.target.value})} className="w-14 h-10 p-1" /><span className="text-xs text-muted-foreground">Choose a precise coat colour</span></div></div>
        <div className="space-y-2"><Label>Eye colour</Label><div className="flex gap-2 flex-wrap">{['#3B2A20','#4B86B4','#6A9B55','#D5A83B','#8B6BB1','#202020'].map(c => <button key={c} aria-label={'Set eye colour '+c} onClick={() => update({eyeColor:c})} className={'h-8 w-8 rounded-full border-2 '+(appearance.eyeColor === c ? 'border-primary ring-2 ring-primary/20' : 'border-border')} style={{backgroundColor:c}} />)}</div></div>
        <div className="grid sm:grid-cols-2 gap-4"><div className="space-y-2"><Label>Coat pattern</Label><Select value={appearance.pattern} onValueChange={v => update({pattern:v as PetAppearance['pattern']})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['none','spots','patches','stripes','mask','tuxedo'].map(v => <SelectItem key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Pattern colour</Label><Input type="color" value={appearance.patternColor} onChange={e => update({patternColor:e.target.value})} className="h-10 p-1" /></div><div className="space-y-2"><Label>Ears</Label><Select value={appearance.earStyle} onValueChange={v => update({earStyle:v as PetAppearance['earStyle']})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['pointed','floppy','round','tufted'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Tail</Label><Select value={appearance.tailStyle} onValueChange={v => update({tailStyle:v as PetAppearance['tailStyle']})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['curly','fluffy','short','long'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Accessory</Label><Select value={appearance.accessory} onValueChange={v => update({accessory:v as PetAppearance['accessory']})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['none','collar','hat','bow','glasses','bandana','nameTag','cape'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Accessory colour</Label><Input type="color" value={appearance.accessoryColor} onChange={e => update({accessoryColor:e.target.value})} className="h-10 p-1" /></div></div>
        <div className="space-y-2"><Label>Visual finish</Label><Select value={appearance.style} onValueChange={v => update({style:v as PetAppearance['style']})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['realistic','game3d','cartoon','plush','anime','fantasy'].map(v => <SelectItem key={v} value={v}>{v === 'game3d' ? '3D game character' : v[0].toUpperCase()+v.slice(1)}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label>Save preset name</Label><Input value={presetName} onChange={e => setPresetName(e.target.value)} maxLength={40} /></div>
        <Button onClick={save} disabled={saving} className="w-full">{saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />} Save appearance</Button>
      </CardContent></Card>
    </div>}
  </div>;
}
