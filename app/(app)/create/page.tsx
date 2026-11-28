'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PetPhotoUpload from '@/components/pets/PetPhotoUpload';
import PetCharacter from '@/components/pets/PetCharacter';
import dynamic from 'next/dynamic';
const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), {
  ssr: false,
  loading: () => <div className="h-[220px] w-[220px] mx-auto animate-pulse rounded-2xl bg-muted" />,
});
import { SPECIES_OPTIONS, STYLE_OPTIONS, defaultAppearance, type Species, type VisualStyle, type PetAppearance } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Loader2, Wand2, Palette, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, Ban } from 'lucide-react';
import { toast } from 'sonner';

const MAX_PETS = 12;
const DAILY_GENERATION_LIMIT = 10;

export default function CreatePetPage() {
  const { user, profile, refreshProfile } = useAuth();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<Species>('dog');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState<string>('unknown');
  const [birthDate, setBirthDate] = useState('');
  const [personality, setPersonality] = useState('');
  const [traits, setTraits] = useState('');
  const [description, setDescription] = useState('');
  const [style, setStyle] = useState<VisualStyle>('realistic');
  const [appearance, setAppearance] = useState<PetAppearance | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    if (!photo) {
      toast.error('Add a photo first.');
      setStep(1);
      return;
    }
    setGenerating(true);
    setGenError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Please log in again.');
      const fnUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-character`;
      const res = await fetch(fnUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ photoDataUrl: photo, species, style, petName: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed.');
      if (!data.imageUrl) throw new Error('The AI service returned no image.');
      setAppearance({ ...defaultAppearance(species), style } as PetAppearance);
      setCharacterUrl(data.imageUrl);
      toast.success('Character generated!');
      setStep(4);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed.';
      if (msg.includes('not configured')) {
        setGenError(
          'AI generation is not configured for this PetDex instance yet. You can continue in Manual mode and design your character by hand — it works fully without the AI service.'
        );
      } else {
        setGenError(msg + ' You can retry, or continue with manual customization.');
      }
      setAppearance({ ...defaultAppearance(species), style } as PetAppearance);
      setStep(4);
    } finally {
      setGenerating(false);
    }
  };

  const [characterUrl, setCharacterUrl] = useState<string | null>(null);
  const [savedPetId, setSavedPetId] = useState<string | null>(null);
  const [show3dPreview, setShow3dPreview] = useState(true);

  const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
    const res = await fetch(dataUrl);
    return res.blob();
  };

  const handleSave = async () => {
    if (!user || !appearance) return;
    setSaving(true);
    try {
      let photoUrl: string | null = null;
      let characterUrlSaved: string | null = characterUrl;

      if (photo) {
        const blob = await dataUrlToBlob(photo);
        const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
        const p1 = `${user.id}/${Date.now()}-original.${ext}`;
        const { error: up1 } = await supabase.storage.from('pet-originals').upload(p1, blob, { contentType: blob.type, upsert: false });
        if (up1) throw new Error(up1.message);
        photoUrl = p1;
      }

      if (characterUrl) {
        try {
          const imgRes = await fetch(characterUrl);
          if (imgRes.ok) {
            const cblob = await imgRes.blob();
            const ext = cblob.type.includes('png') ? 'png' : 'jpg';
            const p2 = `${user.id}/${Date.now()}-character.${ext}`;
            const { error: up2 } = await supabase.storage.from('pet-characters').upload(p2, cblob, { contentType: cblob.type, upsert: false });
            if (!up2) {
              const { data: publicImage } = supabase.storage.from('pet-characters').getPublicUrl(p2);
              characterUrlSaved = publicImage.publicUrl;
            } else {
              throw new Error(up2.message);
            }
          }
        } catch {
          // keep remote url as-is
        }
      }

      const { data: pet, error } = await supabase
        .from('pets')
        .insert({
          name: name.trim(),
          species,
          breed: breed.trim() || null,
          gender,
          birth_date: birthDate || null,
          personality: personality.trim() || null,
          traits: traits.trim() || null,
          description: description.trim() || null,
          photo_url: photoUrl,
          character_image_url: characterUrlSaved,
          appearance,
        })
        .select('id')
        .single();
      if (error) throw error;

      if (photoUrl) {
        const photoBlob = await dataUrlToBlob(photo!);
        const { error: imageError } = await supabase.from('pet_images').insert({
          pet_id: pet.id, kind: 'original', storage_path: photoUrl,
          mime: photoBlob.type || 'image/jpeg', bytes: photoBlob.size,
        });
        if (imageError) throw imageError;
      }
      if (characterUrl) {
        const { error: generationError } = await supabase.from('ai_generations').insert({
          pet_id: pet.id,
          style: style === 'realistic' ? 'realistic_3d' : style === 'game3d' ? 'game_3d' : style,
          status: 'succeeded',
          photo_path: photoUrl,
          result_path: characterUrlSaved,
          model: 'gpt-image-1',
        });
        if (generationError) throw generationError;
        if (characterUrlSaved) {
          const { error: generatedImageError } = await supabase.from('pet_images').insert({
            pet_id: pet.id, kind: 'generated', storage_path: characterUrlSaved,
            mime: 'image/png', bytes: 0,
          });
          if (generatedImageError) throw generatedImageError;
        }
      }

      await refreshProfile();
      toast.success(`${name} joined your PetDex!`);
      setSavedPetId(pet.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save pet.');
    } finally {
      setSaving(false);
    }
  };

  if (savedPetId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
        <h1 className="font-display text-3xl font-bold mt-4">{name} is ready!</h1>
        <p className="text-muted-foreground mt-2">Your pet has been saved to My PetDex.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href={`/pet?id=${encodeURIComponent(savedPetId)}`}>View pet profile</Link></Button>
          <Button variant="outline" asChild><Link href="/world">Play in the virtual world</Link></Button>
          <Button variant="ghost" onClick={() => { setSavedPetId(null); setStep(1); setPhoto(null); setName(''); setCharacterUrl(null); setAppearance(null); }}>
            Create another pet
          </Button>
        </div>
      </div>
    );
  }

  const stepTitles = ['Upload photo', 'Pet details', 'Choose style', 'Generate & save'];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Create Your Pet</h1>
      <p className="text-muted-foreground mt-1">Bring your real pet into PetDex in four steps.</p>

      {/* Stepper */}
      <div className="flex items-center gap-2 my-8">
        {stepTitles.map((t, i) => (
          <div key={t} className="flex-1">
            <div className={cn('h-2 rounded-full', i + 1 <= step ? 'bg-primary' : 'bg-muted')} />
            <p className={cn('text-xs mt-1.5 font-medium', i + 1 === step ? 'text-foreground' : 'text-muted-foreground')}>{t}</p>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <PetPhotoUpload value={photo} onChange={setPhoto} />
          <div className="flex justify-end">
            <Button disabled={!photo} onClick={() => setStep(2)}>
              Next: Pet details <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Pet name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Buddy" />
            </div>
            <div className="space-y-1.5">
              <Label>Animal type *</Label>
              <Select value={species} onValueChange={(v) => setSpecies(v as Species)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SPECIES_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Breed (optional)</Label>
              <Input value={breed} onChange={(e) => setBreed(e.target.value)} maxLength={60} placeholder="Golden Retriever" />
            </div>
            <div className="space-y-1.5">
              <Label>Gender (optional)</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="unknown">Prefer not to say</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Birthday (optional)</Label>
              <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Personality</Label>
              <Input value={personality} onChange={(e) => setPersonality(e.target.value)} maxLength={40} placeholder="Playful and curious" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Special characteristics</Label>
            <Textarea value={traits} onChange={(e) => setTraits(e.target.value)} maxLength={240} rows={2} placeholder="White patch over one eye, crooked ear, loves squeaky toys..." />
          </div>
          <div className="space-y-1.5">
            <Label>Short description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={3} placeholder="Tell the community about your pet..." />
          </div>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button disabled={!name.trim()} onClick={() => setStep(3)}>Next: Choose style <ArrowRight className="ml-2 h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {STYLE_OPTIONS.map((s) => (
              <button
                key={s.value}
                onClick={() => setStyle(s.value)}
                className={cn(
                  'rounded-2xl border-2 p-3 text-left transition-all hover:shadow-md',
                  style === s.value ? 'border-primary bg-accent/50' : 'border-border'
                )}
              >
                <PetCharacter species={species} size={90} appearance={{ ...defaultAppearance(species), style: s.value }} className="mx-auto" />
                <p className="font-display text-sm font-semibold mt-1">{s.label}</p>
                <p className="text-xs text-muted-foreground">{s.description}</p>
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wand2 className="h-4 w-4 mr-2" />}
              {generating ? 'Generating...' : 'Generate with AI'}
            </Button>
          </div>
          {generating && (
            <div className="petdex-card p-8 text-center">
              <div className="pet-float inline-block">
                <PetCharacter species={species} size={120} appearance={{ ...defaultAppearance(species), style }} />
              </div>
              <p className="mt-4 font-medium">Recreating {name || 'your pet'} in {STYLE_OPTIONS.find((s) => s.value === style)?.label}...</p>
              <p className="text-sm text-muted-foreground mt-1">Keeping their colors, markings, and features recognizable.</p>
            </div>
          )}
        </div>
      )}

      {step === 4 && appearance && (
        <div className="space-y-6">
          {genError && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 text-amber-900 p-4 flex gap-3 items-start">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">{genError.includes('not configured') ? 'AI service not configured' : 'Generation issue'}</p>
                <p className="mt-1">{genError}</p>
              </div>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <div className="petdex-card p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-2">Original photo</p>
              {photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="Original pet" className="rounded-xl aspect-square object-cover w-full" />
              )}
            </div>
            <div className="petdex-card p-4 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-2">Virtual character</p>
              {show3dPreview ? (
                <div className="h-[220px] w-full">
                  <Pet3D species={species} appearance={appearance} interactive className="h-full w-full" />
                </div>
              ) : characterUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={characterUrl} alt="AI-generated interpretation of your pet" className="rounded-xl aspect-square object-cover w-full" />
              ) : (
                <PetCharacter species={species} appearance={appearance} size={220} className="mx-auto" />
              )}
              <Button size="sm" variant="ghost" className="mt-2 mx-auto flex" onClick={() => setShow3dPreview(!show3dPreview)}>
                {show3dPreview ? 'View 2D version' : 'View in 3D'}
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                {characterUrl ? 'AI-generated interpretation' : 'Live manual preview — edit in the studio'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <Button variant="outline" onClick={() => { setStep(3); setGenError(null); }}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Regenerate
            </Button>
            <div className="flex gap-3">
              <Button onClick={handleSave} disabled={saving || !name.trim()}>
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Palette className="h-4 w-4 mr-2" />}
                Save {characterUrl ? 'with AI character' : 'with manual character'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
