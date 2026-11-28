'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/supabase/auth-provider';
import { createClient } from '@/lib/supabase/client';
import Logo from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Home, Heart, PlusCircle, Palette, Globe2, Compass, Users, Trophy, Bell, Settings, LogOut, Menu, X, Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/pets', label: 'My Pets', icon: Heart },
  { href: '/create', label: 'Create Pet', icon: PlusCircle },
  { href: '/studio', label: 'Customization Studio', icon: Palette },
  { href: '/world', label: 'Virtual World', icon: Globe2 },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/community', label: 'Community', icon: Users },
  { href: '/achievements', label: 'Achievements', icon: Trophy },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, isAdmin, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_read', false)
      .then(({ count }) => setUnread(count ?? 0));
    const channel = supabase
      .channel('notifications-shell')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () =>
        setUnread((u) => u + 1)
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, supabase, pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const navItems = (
    <>
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
            isActive(item.href)
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
        >
          <item.icon className="h-4.5 w-4.5 shrink-0" />
          <span>{item.label}</span>
          {item.href === '/notifications' && unread > 0 && (
            <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-bold text-destructive-foreground">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>
      ))}
      {isAdmin && (
        <Link
          href="/admin"
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
            isActive('/admin')
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-amber-600 hover:bg-accent'
          )}
        >
          <Shield className="h-4.5 w-4.5 shrink-0" />
          <span>Admin</span>
        </Link>
      )}
    </>
  );

  const userBlock = user && (
    <div className="border-t pt-4 mt-4 space-y-2">
      <Link href="/settings" className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-accent transition-colors">
        <Avatar className="h-9 w-9">
          <AvatarImage src={profile?.avatar_url ?? undefined} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {(profile?.display_name || profile?.username || '?').slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{profile?.display_name || profile?.username}</p>
          <p className="text-xs text-muted-foreground truncate">@{profile?.username}</p>
        </div>
      </Link>
      <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground" onClick={() => signOut().then(() => router.push('/'))}>
        <LogOut className="h-4 w-4" /> Log out
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-50 bg-card/95 backdrop-blur border-b h-14 flex items-center justify-between px-4">
        <Link href="/dashboard"><Logo size={30} /></Link>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" asChild className="relative">
            <Link href="/notifications" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />}
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-background pt-14" onClick={() => setOpen(false)}>
          <nav className="p-4 space-y-1 overflow-y-auto h-full" onClick={(e) => e.stopPropagation()}>
            {navItems}
            {userBlock}
          </nav>
        </div>
      )}

      <div className="lg:flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 border-r bg-card p-4">
          <Link href="/dashboard" className="px-2 py-3"><Logo /></Link>
          <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">{navItems}</nav>
          {userBlock}
        </aside>

        <main className="flex-1 lg:ml-64 min-w-0 pb-16 lg:pb-0">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-card border-t flex justify-around py-1.5">
        {[
          { href: '/dashboard', icon: Home, label: 'Home' },
          { href: '/pets', icon: Heart, label: 'Pets' },
          { href: '/create', icon: PlusCircle, label: 'Create' },
          { href: '/world', icon: Globe2, label: 'World' },
          { href: '/community', icon: Users, label: 'Community' },
        ].map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className={cn(
              'flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium rounded-lg',
              isActive(i.href) ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            <i.icon className="h-5 w-5" />
            {i.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
