'use client';

import { useState, useEffect, useMemo, Suspense, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { type Pet } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Bone, Gamepad2, HeartHandshake, BedDouble, Compass, Sparkles, Trophy, MapPin, Loader2, Wand2,
} from 'lucide-react';
import { toast } from 'sonner';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), { ssr: false });

type WorldLocation = 'home' | 'park' | 'garden' | 'playArea' | 'adventure';
type PetAction = 'feed' | 'play' | 'pet' | 'toy' | 'rest' | 'explore';

const LOCATIONS: { id: WorldLocation; name: string; description: string; unlocked: boolean }[] = [
  { id: 'home', name: 'Home', description: 'Your pet’s cozy home base.', unlocked: true },
  { id: 'park', name: 'Pet Park', description: 'Open fields to run and play.', unlocked: true },
  { id: 'garden', name: 'Garden', description: 'A calm, fragrant spot to relax.', unlocked: true },
  { id: 'playArea', name: 'Play Area', description: 'Toys and games galore.', unlocked: true },
  { id: 'adventure', name: 'Adventure Zone', description: 'Unlocks when any pet reaches level 3.', unlocked: false },
];

const ACTIONS: { id: PetAction; label: string; icon: typeof Bone; hint: string }[] = [
  { id: 'feed', label: 'Feed', icon: Bone, hint: '+25 hunger · +4 XP' },
  { id: 'play', label: 'Play', icon: Gamepad2, hint: '+20 happiness · -15 energy · +8 XP' },
  { id: 'pet', label: 'Pet', icon: HeartHandshake, hint: '+8 happiness · +2 XP' },
  { id: 'toy', label: 'Give a Toy', icon: Sparkles, hint: '+14 happiness · -8 energy · +5 XP' },
  { id: 'rest', label: 'Rest', icon: BedDouble, hint: '+30 energy · +2 XP' },
  { id: 'explore', label: 'Explore', icon: Compass, hint: '+10 happiness · +2 friendship · +6 XP' },
];

const LOCATION_THEMES: Record<WorldLocation, { sky: string; ground: string; prop: string; accent: string }> = {
  home: { sky: '#cfe8f7', ground: '#a3d9a5', prop: '#f4a261', accent: '#e76f51' },
  park: { sky: '#bfe3f0', ground: '#8fd18f', prop: '#6c8f4f', accent: '#5777ba' },
  garden: { sky: '#d9f0e5', ground: '#9ed9a0', prop: '#e26d9c', accent: '#7bb662' },
  playArea: { sky: '#cfe3fa', ground: '#f2c94c', prop: '#eb5757', accent: '#2f80ed' },
  adventure: { sky: '#3b3663', ground: '#6c5b7b', prop: '#c06c84', accent: '#f67280' },
};

function Tree({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.8, 8]} />
        <meshStandardMaterial color="#8b5a2b" />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Ball({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.22, 20, 20]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Flower({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
        <meshStandardMaterial color="#4a7c3f" />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Cloud({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh><sphereGeometry args={[0.4, 12, 12]} /><meshStandardMaterial color="#fff" opacity={0.85} transparent /></mesh>
      <mesh position={[0.4, -0.05, 0]}><sphereGeometry args={[0.3, 12, 12]} /><meshStandardMaterial color="#fff" opacity={0.85} transparent /></mesh>
      <mesh position={[-0.4, -0.05, 0]}><sphereGeometry args={[0.3, 12, 12]} /><meshStandardMaterial color="#fff" opacity={0.85} transparent /></mesh>
    </group>
  );
}

function TreasureChest({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.6, 0.4, 0.45]} />
        <meshStandardMaterial color="#8b5a2b" />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.62, 0.12, 0.47]} />
        <meshStandardMaterial color="#6b4423" />
      </mesh>
      <mesh position={[0, 0.35, 0.23]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#f6c445" metalness={0.7} />
      </mesh>
    </group>
  );
}

function WorldCanvas({ location, pet, mood }: { location: WorldLocation; pet: Pet; mood: 'idle' | 'happy' | 'sleepy' }) {
  const theme = LOCATION_THEMES[location];
  const dark = location === 'adventure';
  const trees = useMemo(() => {
    const arr: [number, number, number][] = [];
    const count = location === 'home' ? 3 : 6;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 3.5 + Math.random() * 2;
      arr.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
    }
    return arr;
  }, [location]);
  const flowers = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 12; i++) {
      arr.push([(Math.random() - 0.5) * 7, 0, (Math.random() - 0.5) * 7]);
    }
    return arr;
  }, [location]);

  return (
    <group>
      {/* Sky / fog handled by background color */}
      <hemisphereLight args={[theme.sky, theme.ground, dark ? 0.5 : 0.9]} />
      <directionalLight position={[5, 8, 5]} intensity={dark ? 0.4 : 1.2} castShadow />
      {!dark && <directionalLight position={[-5, 4, -5]} intensity={0.4} />}

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[9, 48]} />
        <meshStandardMaterial color={theme.ground} />
      </mesh>

      {/* Location-specific props */}
      {(location === 'park' || location === 'playArea') && trees.map((p, i) => <Tree key={i} position={p} color={theme.prop} />)}
      {location === 'garden' && flowers.map((p, i) => <Flower key={i} position={p} color={theme.prop} />)}
      {location === 'home' && (
        <group>
          <mesh position={[-3, 0.7, -2]}>
            <boxGeometry args={[1.6, 1.4, 1.4]} />
            <meshStandardMaterial color={theme.prop} />
          </mesh>
          <mesh position={[-3, 1.7, -2]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.2, 0.8, 4]} />
            <meshStandardMaterial color={theme.accent} />
          </mesh>
        </group>
      )}
      {location === 'playArea' && (
        <group>
          <Ball position={[2.2, 0.25, 1]} color={theme.accent} />
          <Ball position={[-2, 0.25, -1.4]} color={theme.prop} />
        </group>
      )}
      {location === 'adventure' && (
        <group>
          <TreasureChest position={[2, 0, 1.5]} />
          <TreasureChest position={[-2.5, 0, -2]} />
          <pointLight position={[0, 2, 0]} intensity={0.6} color="#c06c84" distance={12} />
        </group>
      )}
      {!dark && [0, 1, 2].map((i) => <Cloud key={i} position={[i * 3 - 3, 3 + i * 0.5, -6]} />)}
    </group>
  );
}

export default function WorldPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [pets, setPets] = useState<Pet[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [location, setLocation] = useState<WorldLocation>('home');
  const [mood, setMood] = useState<'idle' | 'happy' | 'sleepy'>('idle');
  const [acting, setActing] = useState(false);
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('pets')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setPets(data ?? []);
        if (data && data.length > 0) setSelectedId(data[0].id);
      });
  }, [user, supabase]);

  const selected = pets?.find((p) => p.id === selectedId) ?? null;
  useEffect(() => {
    if (selected) setLevel(selected.level);
  }, [selected]);

  const unlockedLocations = LOCATIONS.map((l) => l.id === 'adventure' ? { ...l, unlocked: level >= 3 } : l);

  const doAction = useCallback(
    async (action: PetAction) => {
      if (!selected || acting) return;
      setActing(true);
      if (action === 'play' || action === 'toy') setMood('happy');
      if (action === 'rest') setMood('sleepy');
      try {
        const { data, error } = await supabase.rpc('pet_action', { p_pet_id: selected.id, p_action: action });
        if (error) throw error;
        if (data) {
          setPets((prev) => prev?.map((p) => (p.id === selected.id ? { ...p, ...data } : p)) ?? null);
          if (data.level > selected.level) toast.success(`${selected.name} leveled up to ${data.level}!`);
          else toast.success(`${selected.name} enjoyed that!`);
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Interaction failed.');
      } finally {
        setTimeout(() => setActing(false), 900);
        setTimeout(() => setMood('idle'), 1600);
      }
    },
    [selected, acting, supabase]
  );

  if (pets === null) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[420px] w-full rounded-2xl" />
      </div>
    );
  }

  if (pets.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Virtual World</h1>
        <p className="text-muted-foreground mt-2">Create your first pet to enter the world.</p>
        <Button asChild className="mt-6"><Link href="/create">Create your pet</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Virtual World</h1>
          <p className="text-muted-foreground">Explore locations, interact with your pet in 3D.</p>
        </div>
        <div className="w-56">
          <Select value={selectedId ?? undefined} onValueChange={setSelectedId}>
            <SelectTrigger><SelectValue placeholder="Choose pet" /></SelectTrigger>
            <SelectContent>
              {pets.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name} (Lv {p.level})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 mt-6">
        <Card className="overflow-hidden">
          <div
            className="h-[440px] relative"
            style={{ background: `linear-gradient(180deg, ${LOCATION_THEMES[location].sky}, ${LOCATION_THEMES[location].ground})` }}
          >
            {selected && (
              <WorldCanvasLazy location={location} pet={selected} mood={mood} />
            )}
            <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/40 text-white text-sm px-3 py-1.5 rounded-full backdrop-blur">
              <MapPin className="h-4 w-4" /> {LOCATIONS.find((l) => l.id === location)?.name}
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          {selected && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="font-display text-lg">{selected.name}</CardTitle>
                <p className="text-xs text-muted-foreground">Level {selected.level} · {selected.friendship} friendship</p>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {(
                  [
                    ['Happiness', selected.happiness],
                    ['Energy', selected.energy],
                    ['Hunger', selected.hunger],
                    ['XP to next level', ((selected.xp % 100) / 100) * 100],
                  ] as const
                ).map(([label, val]) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium">{Math.round(val)}</span>
                    </div>
                    <Progress value={val} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base">Locations</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {unlockedLocations.map((l) => (
                <button
                  key={l.id}
                  disabled={!l.unlocked}
                  onClick={() => setLocation(l.id)}
                  className={cn(
                    'text-xs font-medium rounded-lg border p-2 text-left transition-colors',
                    location === l.id ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent',
                    !l.unlocked && 'opacity-40 cursor-not-allowed'
                  )}
                >
                  {l.name}
                  {!l.unlocked && <span className="block text-[10px] opacity-75">Locked · Lv 3</span>}
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base">Interact</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {ACTIONS.map((a) => (
                <Button key={a.id} variant="outline" size="sm" disabled={acting} onClick={() => doAction(a.id)} className="justify-start gap-2 h-auto py-2 flex-col items-start">
                  <span className="flex items-center gap-1.5 font-medium">
                    <a.icon className="h-4 w-4" /> {a.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-normal">{a.hint}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function WorldCanvasLazy({ location, pet, mood }: { location: WorldLocation; pet: Pet; mood: 'idle' | 'happy' | 'sleepy' }) {
  const WorldScene = useMemo(
    () =>
      dynamic(() => import('@/components/world/WorldScene'), {
        ssr: false,
        loading: () => (
          <div className="h-full w-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        ),
      }),
    []
  );
  return <WorldScene location={location} appearance={pet.appearance} species={pet.species} mood={mood} />;
}