export interface User {
  user_id: number;
  full_name: string;
  email: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
  auth_uid: string;
  film_watching_reason?: string;
}

export interface Scene {
  scene_id: number;
  date_featured: string;
  title: string;
  movie_title: string;
  image_url: string;
  scene_synopsis?: string;
  scene_explanation?: string;
  created_at: string;
}

export interface Thought {
  thought_id: number;
  scene_id: string;
  user_uid: string;
  content: string;
  audio_url?: string;
  voice_thought_filename?: string;
  audio_duration?: number;
  film_elements?: string[];
  created_at: string;
  updated_at: string;
  is_favorited?: boolean;
  user: User;
  scene: Scene;
}

export interface Favorite {
  id: string;
  thought: Thought;
  user: Pick<User, "auth_uid" | "full_name" | "avatar_url">;
  created_at: string;
}

export interface FeatureRequest {
  id: string;
  user_uid: string;
  request_text: string;
  created_at: string;
  updated_at: string;
}
