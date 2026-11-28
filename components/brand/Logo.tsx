import { PawPrint } from 'lucide-react';

export default function Logo({ size = 32, withText = true }: { size?: number; withText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
        style={{ width: size, height: size }}
      >
        <PawPrint style={{ width: size * 0.62, height: size * 0.62 }} />
      </span>
      {withText && (
        <span className="font-display font-bold text-xl leading-none">
          Pet<span className="text-primary">Dex</span>
        </span>
      )}
    </span>
  );
}
