'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, Save, Settings2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [country, setCountry] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setDisplayName(profile?.display_name ?? ''); setUsername(profile?.username ?? ''); setBio(profile?.bio ?? ''); setCountry(profile?.country ?? ''); setIsPrivate(profile?.is_private ?? false); }, [profile]);
  const save = async () => {
    if (!user) return;
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) { toast.error('Username must be 3–24 characters (letters, numbers or underscore).'); return; }
    setSaving(true);
    const { error } = await createClient().from('profiles').update({ display_name: displayName.trim() || null, username: username.toLowerCase(), bio: bio.trim() || null, country: country.trim() || null, is_private: isPrivate }).eq('id', user.id);
    if (error) toast.error(error.message); else { await refreshProfile(); toast.success('Profile settings saved.'); }
    setSaving(false);
  };
  return <div className="max-w-3xl mx-auto px-4 py-8 space-y-6"><div><p className="text-sm text-muted-foreground">Your account, your choices</p><h1 className="font-display text-3xl font-bold">Settings</h1></div><Card><CardHeader><CardTitle className="font-display flex items-center gap-2"><Settings2 className="h-5 w-5" /> Profile settings</CardTitle></CardHeader><CardContent className="space-y-4"><div className="grid sm:grid-cols-2 gap-4"><div className="space-y-2"><Label>Display name</Label><Input value={displayName} onChange={e => setDisplayName(e.target.value)} maxLength={40} placeholder="Your name" /></div><div className="space-y-2"><Label>Username</Label><Input value={username} onChange={e => setUsername(e.target.value)} maxLength={24} /></div><div className="space-y-2"><Label>Country</Label><Input value={country} onChange={e => setCountry(e.target.value)} maxLength={60} placeholder="India" /></div></div><div className="space-y-2"><Label>Bio</Label><Textarea value={bio} onChange={e => setBio(e.target.value)} maxLength={280} rows={3} placeholder="A little about you and your pets..." /></div><div className="flex items-center justify-between rounded-xl border p-4"><div><p className="font-semibold text-sm">Private profile</p><p className="text-xs text-muted-foreground">Only you can see your profile and pets won't appear in public discovery.</p></div><Switch checked={isPrivate} onCheckedChange={setIsPrivate} /></div><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />} Save settings</Button></CardContent></Card></div>;
}
