'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import type { CommunityPost } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Send, Users, Heart, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CommunityPage() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(true);
  const [posting, setPosting] = useState(false);

  const load = async () => {
    const { data, error } = await createClient().from('posts').select('*, profiles(username, display_name, avatar_url), pets(id, name)').eq('is_removed', false).order('created_at', { ascending: false }).limit(50);
    if (error) toast.error(error.message);
    setPosts((data ?? []) as CommunityPost[]);
    setBusy(false);
  };
  useEffect(() => { load(); }, []);

  const publish = async () => {
    if (!user) { toast.error('Log in to post.'); return; }
    if (!body.trim()) return;
    setPosting(true);
    const { error } = await createClient().from('posts').insert({ user_id: user.id, body: body.trim() });
    if (error) toast.error(error.message);
    else { setBody(''); toast.success('Your post is live!'); await load(); }
    setPosting(false);
  };

  return <div className="max-w-3xl mx-auto px-4 py-8 space-y-6"><div><p className="text-sm text-muted-foreground">A friendly place for pet people</p><h1 className="font-display text-3xl font-bold">Community</h1><p className="text-muted-foreground mt-1">Share little moments, celebrate milestones and meet other pet lovers.</p></div>
    {user && <Card><CardContent className="p-4 flex gap-3"><Avatar><AvatarImage src={profile?.avatar_url ?? undefined} /><AvatarFallback>{(profile?.display_name || profile?.username || 'P').slice(0,1).toUpperCase()}</AvatarFallback></Avatar><div className="flex-1 space-y-3"><Textarea value={body} onChange={e => setBody(e.target.value)} maxLength={1000} placeholder="Share a moment from your pet's day..." rows={3} /><div className="flex justify-between items-center"><span className="text-xs text-muted-foreground">{body.length}/1000</span><Button onClick={publish} disabled={posting || !body.trim()}>{posting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />} Publish</Button></div></div></CardContent></Card>}
    {busy ? <div className="py-16 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div> : posts.length ? <div className="space-y-4">{posts.map(post => <Card key={post.id}><CardContent className="p-5"><div className="flex items-center gap-3"><Avatar><AvatarImage src={post.profiles?.avatar_url ?? undefined} /><AvatarFallback>{(post.profiles?.display_name || post.profiles?.username || 'P').slice(0,1).toUpperCase()}</AvatarFallback></Avatar><div><p className="font-semibold text-sm">{post.profiles?.display_name || post.profiles?.username || 'PetDex member'}</p><p className="text-xs text-muted-foreground">@{post.profiles?.username || 'member'} · {new Date(post.created_at).toLocaleDateString()}</p></div></div>{post.body && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{post.body}</p>}{post.pets && <p className="mt-3 text-xs text-primary">Featuring {post.pets.name}</p>}<div className="flex gap-4 mt-4 pt-3 border-t text-xs text-muted-foreground"><span className="flex items-center gap-1"><Heart className="h-4 w-4" /> Pet lover</span><span className="flex items-center gap-1"><MessageCircle className="h-4 w-4" /> Community post</span></div></CardContent></Card>)}</div> : <Card><CardContent className="py-16 text-center"><Users className="h-10 w-10 mx-auto text-primary" /><h2 className="font-display text-xl font-bold mt-4">The feed is just getting started</h2><p className="text-sm text-muted-foreground mt-1">Be the first to share a story with the community.</p><Button variant="outline" asChild className="mt-4"><Link href="/explore">Explore public pets</Link></Button></CardContent></Card>}
  </div>;
}
