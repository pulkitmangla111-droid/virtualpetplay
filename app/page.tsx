import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import PetCharacter from '@/components/pets/PetCharacter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SPECIES_OPTIONS, STYLE_OPTIONS, defaultAppearance, type Species, type VisualStyle } from '@/lib/types';
import { Upload, Wand2, Palette, Globe2, Heart, Gamepad2, Sparkles, Camera, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const speciesList: Species[] = ['dog', 'cat', 'rabbit', 'bird', 'hamster'];
  const styleList: VisualStyle[] = ['cartoon', 'realistic', 'game3d', 'plush'];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <header className="sticky top-0 z-50 backdrop-blur bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/explore">Explore</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="max-w-6xl mx-auto px-4 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Badge variant="secondary" className="mb-4 gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> AI-powered pet recreation
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1]">
              Your Real Pet.<br />
              <span className="petdex-gradient-text">Your Digital World.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-xl">
              Upload a photo of your dog, cat, rabbit, or feathered friend — PetDex recreates
              them as a virtual character you can customize, care for, and show off in a
              living pet universe.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild className="h-12 px-7 text-base">
                <Link href="/signup">
                  Recreate your pet <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-7 text-base">
                <Link href="/explore">Meet the community</Link>
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Camera className="h-4 w-4 text-primary" /> Photo-based</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" /> Private by default</span>
              <span className="flex items-center gap-1.5"><Heart className="h-4 w-4 text-primary" /> Free to start</span>
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              {speciesList.map((sp, i) => (
                <div
                  key={sp}
                  className={`petdex-card p-4 flex flex-col items-center ${i % 2 === 0 ? 'pet-float' : ''}`}
                  style={{ animationDelay: `${i * 0.4}s` }}
                >
                  <PetCharacter
                    species={sp}
                    appearance={{
                      ...defaultAppearance(sp),
                      style: styleList[i % styleList.length],
                      accessory: i % 2 === 0 ? 'collar' : 'bow',
                      accessoryColor: ['#E2557B', '#3B82C4', '#5EB0E5', '#F2A93B', '#7BB662'][i],
                    }}
                    size={130}
                  />
                  <span className="font-display font-semibold capitalize">{SPECIES_OPTIONS.find((s) => s.value === sp)?.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-card border-y">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="font-display text-3xl font-bold text-center">From photo to virtual friend in four steps</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Upload, title: 'Upload a photo', body: 'Snap or choose a picture of your real pet. Your photos stay private.' },
              { icon: Wand2, title: 'AI recreation', body: 'Pick a style — realistic, cartoon, anime, plush, and more — and let the AI reinterpret your pet.' },
              { icon: Palette, title: 'Customize', body: 'Fine-tune colors, patterns, ears, tails, and accessories in the studio.' },
              { icon: Gamepad2, title: 'Play & share', body: 'Feed, play, and explore with your pet, then share their profile with the community.' },
            ].map((s, i) => (
              <div key={s.title} className="petdex-card p-6 relative">
                <span className="absolute top-4 right-5 font-display text-4xl font-bold text-accent">{i + 1}</span>
                <div className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center mb-4">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Styles showcase */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="font-display text-3xl font-bold text-center">Six artistic styles</h2>
          <p className="text-center text-muted-foreground mt-2">Every recreation honors your pet&apos;s real colors, markings, and features.</p>
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {STYLE_OPTIONS.map((st) => (
              <div key={st.value} className="petdex-card p-4 text-center">
                <PetCharacter
                  species="dog"
                  size={110}
                  className="mx-auto"
                  appearance={{ ...defaultAppearance('dog'), style: st.value, accessory: 'collar' }}
                />
                <p className="font-display text-sm font-semibold mt-2">{st.label.replace(' Pet', '').replace('3D ', '3D ')}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white/15 rounded-2xl p-4">
              <PetCharacter species="cat" size={140} className="pet-float" appearance={{ ...defaultAppearance('cat'), accessory: 'glasses' }} />
            </div>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Your pet is waiting</h2>
          <p className="mt-3 text-primary-foreground/85 text-lg">
            Create a free account and bring your best friend into PetDex today.
          </p>
          <Button size="lg" variant="secondary" asChild className="mt-8 h-12 px-8 text-base font-semibold">
            <Link href="/signup">Start recreating</Link>
          </Button>
        </div>
      </section>

      <footer className="py-10 border-t">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} PetDex. Made for pet lovers.</p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/explore" className="hover:text-primary">Explore</Link>
            <Link href="/login" className="hover:text-primary">Log in</Link>
            <Link href="/signup" className="hover:text-primary">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
