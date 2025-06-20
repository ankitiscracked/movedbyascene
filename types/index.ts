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

export interface Emotion {
  name: string;
  explanation: string;
}

export interface Scene {
  scene_id: number;
  date_featured: string;
  title: string;
  movie_title: string;
  scene_public_id: string;
  scene_synopsis?: string;
  scene_explanation?: string;
  status?: "upcoming" | "featured" | "retired";
  vote_count?: number;
  upvote_count?: number;
  downvote_count?: number;
  user_vote?: "upvote" | "downvote" | null;
  created_at: string;
}

export interface SceneQuickReaction {
  reaction_id: string;
  scene_id: number;
  user_uid: string;
  reaction_name: string;
  created_at: string;
  updated_at: string;
  user: Pick<User, "auth_uid" | "full_name" | "avatar_url" | "created_at">;
  scene: Scene;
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
  prompt_id?: number;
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

export interface SceneVote {
  vote_id: string;
  scene_id: number;
  user_uid: string;
  vote_type: "upvote" | "downvote";
  created_at: string;
  updated_at: string;
  user: Pick<
    User,
    | "auth_uid"
    | "full_name"
    | "avatar_url"
    | "created_at"
    | "film_watching_reason"
  >;
  scene: Scene;
}

export interface SceneRequest {
  id: string;
  user_uid: string;
  film_name: string;
  scene_description: string;
  created_at: string;
}

export interface UpcomingScene {
  id: string;
  movie_title: string;
  scene_title: string;
  scene_synopsis: string;
  image_url?: string;
  status: "active" | "featured" | "retired";
  yes_votes: number;
  no_votes: number;
  created_at: string;
  updated_at: string;
  user_vote?: "yes" | "no" | null;
}

export interface UpcomingSceneVote {
  id: string;
  scene_id: string;
  user_uid: string;
  vote_type: "yes" | "no";
  created_at: string;
  updated_at: string;
}

export interface SceneQuestion {
  question_id: string;
  scene_id: string;
  user_uid: string;
  question_text: string;
  created_at: string;
  updated_at: string;
  user: User;
  scene: Scene;
  answers?: SceneAnswer[];
}

export interface SceneAnswer {
  answer_id: string;
  question_id: string;
  user_uid: string;
  answer_text: string;
  created_at: string;
  updated_at: string;
  user: User;
  scene: Scene;
  question: SceneQuestion;
}

export type FeedItemType = "reaction" | "thought" | "question" | "answer";

export interface FeedItem {
  id: string;
  type: FeedItemType;
  created_at: string;
  user: {
    full_name: string;
    auth_uid: string;
    created_at: string;
    film_watching_reason?: string;
  };
  scene: {
    scene_id: number;
    title: string;
    movie_title: string;
    date_featured: string;
    scene_public_id: string;
    scene_synopsis?: string;
  };
  metadata: {
    // For thoughts
    thought_content?: string;
    thought_prompt?: string;
    thought_mode?: "text" | "audio";
    film_elements?: string[];
    audio_url?: string;
    audio_duration?: number;
    // For reactions
    reaction_type?: string;
    // For votes
    vote_type?: string;
    // For questions
    question_text?: string;
    // For answers
    answer_text?: string;
  };
}
