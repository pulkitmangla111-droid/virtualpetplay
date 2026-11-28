import Link from 'next/link';
import dynamic from 'next/dynamic';
import Logo from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Camera, ShieldCheck, Heart, Sparkles, Wand2, Palette, Gamepad2, Users, Globe2, PawPrint, Star, Play } from 'lucide-react';

const HeroPetShowcase = dynamic(() => import('@/components/pets/HeroPetShowcase'), { ssr: false });

const steps = [
  { icon: Camera, title: 'Add your pet photo', body: 'Start with a photo and tell PetDex a little about your companion.' },
  { icon: Wand2, title: 'Create their character', body: 'Choose a species, colours, markings and a visual style for their digital look.' },
  { icon: Palette, title: 'Make it yours', body: 'Fine-tune the details, accessories and personality in your customization studio.' },
  { icon: Gamepad2, title: 'Play in their world', body: 'Care for your pet, explore cozy locations and build friendship as you play.' },
];

const highlights = [
  { icon: PawPrint, title: 'A companion that feels yours', body: 'Give your pet a name, personality, appearance and a place to call home.' },
  { icon: Globe2, title: 'A world to explore', body: 'Visit the park, garden and play area with your animated 3D companion.' },
  { icon: Users, title: 'A community of pet lovers', body: 'Discover public pets, share moments and celebrate every little milestone.' },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7fbf8] text-[#18352c]">
      <header className="sticky top-0 z-50 border-b border-emerald-950/5 bg-[#f7fbf8]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <Link href="#how-it-works" className="transition hover:text-emerald-700">How it works</Link>
            <Link href="#features" className="transition hover:text-emerald-700">Features</Link>
            <Link href="/explore" className="transition hover:text-emerald-700">Explore pets</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild className="hidden sm:inline-flex"><Link href="/login">Log in</Link></Button>
            <Button asChild className="rounded-full bg-emerald-800 px-5 text-white shadow-lg shadow-emerald-900/15 hover:bg-emerald-700">
              <Link href="/signup">Get started <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-amber-100/70 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[.95fr_1.05fr] lg:gap-8">
          <div className="relative z-10">
            <Badge className="mb-6 gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-emerald-800 shadow-sm hover:bg-white">
              <Sparkles className="h-3.5 w-3.5" /> YOUR PET, REIMAGINED
            </Badge>
            <h1 className="max-w-2xl font-display text-5xl font-extrabold leading-[1.04] tracking-tight text-[#15392e] sm:text-6xl lg:text-[4.4rem]">
              Their world.<br /><span className="petdex-gradient-text">Your best friend.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Turn the pet you love into an animated 3D companion. Customize their look, care for them and explore a little world made just for them.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild className="h-13 rounded-full bg-emerald-800 px-7 text-base text-white shadow-xl shadow-emerald-900/20 hover:bg-emerald-700">
                <Link href="/signup">Create your pet <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-13 rounded-full border-emerald-900/15 bg-white/80 px-7 text-base hover:bg-white">
                <Link href="/explore"><Play className="mr-2 h-4 w-4" /> Explore community</Link>
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-500">
              <span className="flex items-center gap-2"><Camera className="h-4 w-4 text-emerald-700" /> Photo-inspired</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-700" /> Privacy controls</span>
              <span className="flex items-center gap-2"><Heart className="h-4 w-4 text-emerald-700" /> Free to begin</span>
            </div>
            <div className="mt-12 flex items-center gap-3 border-t border-emerald-900/10 pt-6">
              <div className="flex -space-x-2 text-xl"><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7fbf8] bg-amber-100">🐶</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7fbf8] bg-pink-100">🐱</span><span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f7fbf8] bg-sky-100">🐰</span></div>
              <p className="text-xs leading-5 text-slate-500"><strong className="text-slate-700">One cozy universe</strong><br />For every kind of pet personality.</p>
            </div>
          </div>
          <div className="relative lg:pl-4">
            <HeroPetShowcase />
            <div className="pointer-events-none absolute -bottom-8 -left-4 hidden items-center gap-3 rounded-2xl border border-white bg-white/90 p-3 shadow-xl shadow-emerald-900/10 backdrop-blur sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-xl">✨</span>
              <span><strong className="block text-sm text-slate-800">A little more life</strong><small className="text-slate-500">Move, play and explore</small></span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-y border-emerald-950/5 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-emerald-700">More than a character</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#183b30] sm:text-4xl">A tiny world full of personality</h2>
            <p className="mt-4 leading-7 text-slate-500">Create a companion, give them care and let their story grow with you.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {highlights.map((item, i) => (
              <article key={item.title} className="group rounded-3xl border border-emerald-950/5 bg-[#f8fbf8] p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800 transition group-hover:scale-105"><item.icon className="h-6 w-6" /></div>
                <h3 className="mt-6 font-display text-xl font-bold text-[#183b30]">{item.title}</h3>
                <p className="mt-3 leading-7 text-slate-500">{item.body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">Discover PetDex <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.25em] text-emerald-700">Simple to start</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#183b30] sm:text-4xl">From photo to playtime</h2>
            </div>
            <p className="max-w-md leading-7 text-slate-500">A few little steps are all it takes to bring your virtual companion to life.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div key={step.title} className="relative rounded-3xl border border-emerald-950/5 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="absolute right-6 top-5 font-display text-4xl font-black text-emerald-100">0{i + 1}</span>
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-800"><step.icon className="h-5 w-5" /></div>
                <h3 className="mt-6 font-display text-lg font-bold text-[#183b30]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#12382d] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-20 -top-32 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -right-10 h-96 w-96 rounded-full bg-amber-300/15 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><Star className="h-7 w-7 text-amber-300" /></div>
            <h2 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Ready to meet your digital best friend?</h2>
            <p className="mt-4 leading-7 text-emerald-50/75">Create your PetDex, customize your companion and step into their world.</p>
            <Button size="lg" asChild className="mt-8 h-12 rounded-full bg-white px-8 font-bold text-emerald-900 hover:bg-emerald-50">
              <Link href="/signup">Start your PetDex <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-emerald-950/5 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} PetDex. Made for pet lovers.</p>
          <div className="flex gap-5 text-sm text-slate-500">
            <Link href="/explore" className="hover:text-emerald-800">Explore</Link>
            <Link href="/login" className="hover:text-emerald-800">Log in</Link>
            <Link href="/signup" className="hover:text-emerald-800">Sign up</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
