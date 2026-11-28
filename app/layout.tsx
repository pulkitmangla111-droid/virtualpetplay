import './globals.css';
import type { Metadata } from 'next';
import { Inter, Baloo_2 } from 'next/font/google';
import { AuthProvider } from '@/lib/supabase/auth-provider';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const baloo = Baloo_2({ subsets: ['latin'], variable: '--font-baloo' });

export const metadata: Metadata = {
  title: 'PetDex — Your Real Pet. Your Digital World.',
  description:
    'Recreate your real pet as a digital character, customize them, care for them in a virtual world, and share them with a community of pet lovers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${baloo.variable}`}>
      <body className="font-sans">
        <AuthProvider>
          {children}
          <Toaster richColors position="top-center" />
        </AuthProvider>
      </body>
    </html>
  );
}
