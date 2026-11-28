'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { PawPrint, RotateCcw, Sparkles } from 'lucide-react';
import { defaultAppearance, type Species, type VisualStyle } from '@/lib/types';

const Pet3D = dynamic(() => import('@/components/pets/Pet3D'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[2rem] bg-white/10" />,
});

const choices: { value: Species; label: string; emoji: string }[] = [
  { value: 'dog', label: 'Dog', emoji: '🐶' },
  { value: 'cat', label: 'Cat', emoji: '🐱' },
  { value: 'rabbit', label: 'Rabbit', emoji: '🐰' },
  { value: 'bird', label: 'Bird', emoji: '🐦' },
  { value: 'hamster', label: 'Hamster', emoji: '🐹' },
  { value: 'guinea_pig', label: 'Guinea pig', emoji: '🐾' },
  { value: 'turtle', label: 'Turtle', emoji: '🐢' },
  { value: 'fish', label: 'Fish', emoji: '🐠' },
];

const styles: { value: VisualStyle; label: string }[] = [
  { value: 'realistic', label: 'Realistic' },
  { value: 'cartoon', label: 'Cartoon' },
  { value: 'game3d', label: '3D Game' },
  { value: 'plush', label: 'Plush' },
  { value: 'fantasy', label: 'Fantasy' },
];

export default function HeroPetShowcase() {
  const [species, setSpecies] = useState<Species>('dog');
  const [style, setStyle] = useState<VisualStyle>('realistic');
  const appearance = useMemo(() => ({
    ...defaultAppearance(species),
    bodyColor: species === 'cat' ? '#D6A77A' : species === 'bird' ? '#64B9E8' : species === 'hamster' || species === 'guinea_pig' ? '#D6A36C' : species === 'rabbit' ? '#E8DDD0' : species === 'turtle' ? '#68B77B' : species === 'fish' ? '#F29B45' : '#B98255',
    secondaryColor: '#F8E9D7',
    accessory: species === 'fish' || species === 'turtle' || species === 'bird' ? 'none' as const : 'collar' as const,
    accessoryColor: '#F5B544',
    style,
  }), [species, style]);

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-emerald-300/30 via-cyan-300/20 to-amber-200/30 blur-3xl" />
      <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#102a25] p-4 shadow-[0_30px_100px_-35px_rgba(16,185,129,.55)] sm:p-5">
        <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(circle at 50% 30%, rgba(95,220,180,.25), transparent 48%), radial-gradient(circle at 90% 90%, rgba(245,181,68,.15), transparent 35%)' }} />
        <div className="relative flex items-center justify-between gap-3 px-1 pt-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.24em] text-emerald-200/75">PetDex 3D studio</p>
            <p className="mt-1 text-sm font-semibold text-white">Meet your virtual companion</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-100">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" /> LIVE 3D
          </span>
        </div>
        <div className="relative mt-2 h-[300px] overflow-hidden rounded-[1.5rem] sm:h-[360px]">
          <div className="pointer-events-none absolute inset-x-8 bottom-5 h-10 rounded-[50%] bg-emerald-300/20 blur-2xl" />
          <Pet3D species={species} appearance={appearance} mood="happy" interactive className="h-full w-full" />
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[10px] font-medium tracking-wide text-white/70 backdrop-blur">
            Drag to rotate · Tap your pet to make it jump
          </div>
        </div>
        <div className="relative mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {choices.map((item) => (
              <button key={item.value} onClick={() => setSpecies(item.value)} aria-pressed={species === item.value}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${species === item.value ? 'border-emerald-300 bg-emerald-300 text-[#102a25]' : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'}`}>
                <span className="mr-1">{item.emoji}</span>{item.label}
              </button>
            ))}
          </div>
          <button onClick={() => { setSpecies('dog'); setStyle('realistic'); }} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-white/65 transition hover:bg-white/10 hover:text-white">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
        <div className="relative mt-3 flex items-center justify-between border-t border-white/10 pt-3">
          <span className="text-xs text-white/55">Choose a look</span>
          <div className="flex gap-1.5">
            {styles.map((item) => (
              <button key={item.value} onClick={() => setStyle(item.value)} aria-pressed={style === item.value}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${style === item.value ? 'bg-white text-[#102a25]' : 'text-white/65 hover:bg-white/10'}`}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="relative mt-3 flex items-center gap-2 text-[11px] text-emerald-100/65">
          <Sparkles className="h-3.5 w-3.5" /> Procedural 3D character · Animated in real time
        </div>
      </div>
    </div>
  );
}
