export type Species =
  | 'dog'
  | 'cat'
  | 'rabbit'
  | 'bird'
  | 'hamster'
  | 'guinea_pig'
  | 'turtle'
  | 'fish'
  | 'other';

export type VisualStyle = 'realistic' | 'cartoon' | 'game3d' | 'anime' | 'plush' | 'fantasy';

export interface PetAppearance {
  bodyColor: string;
  secondaryColor: string;
  pattern: 'none' | 'spots' | 'patches' | 'stripes' | 'mask' | 'tuxedo';
  patternColor: string;
  eyeColor: string;
  earStyle: 'pointed' | 'floppy' | 'round' | 'tufted';
  tailStyle: 'curly' | 'fluffy' | 'short' | 'long';
  marking: 'none' | 'blaze' | 'eyepatch' | 'socks' | 'heart';
  accessory: 'none' | 'collar' | 'hat' | 'bow' | 'glasses' | 'bandana' | 'nameTag' | 'cape';
  accessoryColor: string;
  style: VisualStyle;
}

export interface PetStats {
  happiness: number;
  energy: number;
  hunger: number;
  xp: number;
  level: number;
  friendship: number;
}

export interface Pet {
  id: string;
  user_id: string;
  name: string;
  species: Species;
  breed: string | null;
  gender: string | null;
  birth_date: string | null;
  personality: string | null;
  traits: string | null;
  description: string | null;
  photo_url: string | null;
  photo_public: boolean;
  character_image_url: string | null;
  appearance: PetAppearance;
  is_public: boolean;
  is_favorite: boolean;
  xp: number;
  level: number;
  happiness: number;
  energy: number;
  hunger: number;
  friendship: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  country: string | null;
  is_private: boolean;
  is_banned: boolean;
  created_at: string;
}

export interface PetComment {
  id: string;
  pet_id: string;
  user_id: string;
  body: string;
  is_approved: boolean;
  is_removed: boolean;
  created_at: string;
  profiles?: { username: string; display_name: string | null; avatar_url: string | null };
}

export interface CommunityPost {
  id: string;
  user_id: string;
  pet_id: string | null;
  body: string | null;
  image_url: string | null;
  is_removed: boolean;
  created_at: string;
  profiles?: { username: string; display_name: string | null; avatar_url: string | null };
  pets?: { id: string; name: string } | null;
}

export interface AppNotification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: 'like' | 'comment' | 'follow' | 'achievement' | 'level' | 'system';
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Achievement {
  key: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  sort_order: number;
}

export interface UserAchievement {
  user_id: string;
  achievement_key: string;
  unlocked_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_type: 'post' | 'comment' | 'pet' | 'user';
  target_id: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  created_at: string;
}

export const SPECIES_OPTIONS: { value: Species; label: string }[] = [
  { value: 'dog', label: 'Dog' },
  { value: 'cat', label: 'Cat' },
  { value: 'rabbit', label: 'Rabbit' },
  { value: 'bird', label: 'Bird' },
  { value: 'hamster', label: 'Hamster' },
  { value: 'guinea_pig', label: 'Guinea Pig' },
  { value: 'turtle', label: 'Turtle' },
  { value: 'fish', label: 'Fish' },
  { value: 'other', label: 'Other' },
];

export const STYLE_OPTIONS: { value: VisualStyle; label: string; description: string }[] = [
  { value: 'realistic', label: 'Realistic 3D Pet', description: 'Lifelike proportions and soft shading' },
  { value: 'cartoon', label: 'Cute Cartoon Pet', description: 'Big eyes, playful and friendly' },
  { value: 'game3d', label: '3D Game Character', description: 'Stylized game-ready look' },
  { value: 'anime', label: 'Anime-Inspired Pet', description: 'Expressive anime-style features' },
  { value: 'plush', label: 'Soft Toy / Plush Pet', description: 'Fluffy stitched plush texture' },
  { value: 'fantasy', label: 'Fantasy Pet', description: 'Magical accents and glow' },
];

export const defaultAppearance = (species: Species): PetAppearance => ({
  bodyColor: species === 'bird' ? '#5EB0E5' : species === 'fish' ? '#F2994A' : species === 'turtle' ? '#6FCF97' : '#C68B59',
  secondaryColor: '#FFFFFF',
  pattern: 'none',
  patternColor: '#8A5A33',
  eyeColor: '#3B2A20',
  earStyle: species === 'cat' ? 'pointed' : 'floppy',
  tailStyle: 'fluffy',
  marking: 'none',
  accessory: 'none',
  accessoryColor: '#E2557B',
  style: 'cartoon',
});
