'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/supabase/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Settings, Users, AlertTriangle } from 'lucide-react';

export default function AdminPage() {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div className="p-10 text-center text-muted-foreground">Checking admin access…</div>;
  if (!isAdmin) return <div className="max-w-xl mx-auto px-4 py-20 text-center"><ShieldCheck className="h-10 w-10 mx-auto text-muted-foreground" /><h1 className="font-display text-2xl font-bold mt-4">Admin access required</h1><p className="text-sm text-muted-foreground mt-2">This area is available only to PetDex administrators.</p><Button asChild className="mt-5"><Link href="/dashboard">Return to dashboard</Link></Button></div>;
  return <div className="max-w-5xl mx-auto px-4 py-8 space-y-6"><div><p className="text-sm text-muted-foreground">Platform operations</p><h1 className="font-display text-3xl font-bold">Admin console</h1><p className="text-muted-foreground mt-1">Your administrator role is active.</p></div><div className="grid sm:grid-cols-2 gap-4"><Card><CardContent className="p-5"><Users className="h-6 w-6 text-primary" /><h2 className="font-display font-bold mt-3">Community operations</h2><p className="text-sm text-muted-foreground mt-1">Explore public profiles and posts while the moderation service is being connected.</p><Button variant="outline" asChild className="mt-4"><Link href="/community">Open community</Link></Button></CardContent></Card><Card><CardContent className="p-5"><AlertTriangle className="h-6 w-6 text-amber-600" /><h2 className="font-display font-bold mt-3">Moderation service</h2><p className="text-sm text-muted-foreground mt-1">Report review and account moderation are intentionally not exposed directly from the browser. They need a Supabase Edge Function using a server-only service-role key.</p><p className="text-xs text-muted-foreground mt-3">Pending external setup · no service-role key is stored in this repository.</p></CardContent></Card></div><Card><CardContent className="p-5 flex items-center gap-3"><Settings className="h-5 w-5 text-primary" /><div className="flex-1"><p className="font-semibold text-sm">Account and privacy settings</p><p className="text-xs text-muted-foreground">Manage your profile as a normal PetDex user.</p></div><Button variant="outline" asChild><Link href="/settings">Settings</Link></Button></CardContent></Card></div>;
}
