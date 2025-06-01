import type { Scene, Thought } from "~/types";
import { useQuery } from "@tanstack/vue-query";

export const useScenes = () => {
  const { $supabase } = useNuxtApp();
  const currentScene = ref<Scene | null>(null);
  const thoughts = ref<Thought[]>([]);

  const { data: scenes, isLoading: scenesLoading } = useQuery({
    queryKey: ["scenes"],
    queryFn: () => fetchScenes(),
    staleTime: 1000 * 60 * 60 * 12, // 12 hours
  });

  // Fetch all scenes
  const fetchScenes = async () => {
    try {
      const { data, error } = await $supabase
        .from("scenes")
        .select("*")
        .order("date_featured", { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching scenes:", error);
    }
  };

  // Fetch scene by date
  const fetchSceneByDate = async (
    date: string
  ): Promise<{ currentScene: Scene | null; thoughts: Thought[] }> => {
    try {
      const { data, error } = await $supabase
        .from("scenes")
        .select(
          `*,
          thoughts:thoughts(
            *,
            user:users(full_name, avatar_url)
          )
        `
        )
        .eq("date_featured", date)
        .single();

      if (error) {
        console.log(
          `No scene data found in database for date: ${date}, ${error}`
        );
        throw error;
      }

      return { currentScene: data, thoughts: data?.thoughts || [] };
    } catch (error) {
      console.error("Error fetching scene:", error);
      throw error;
    }
  };

  // Fetch thoughts for a scene
  const fetchThoughts = async (sceneId: number) => {
    try {
      const { data, error } = await $supabase
        .from("thoughts")
        .select(
          `
          *,
          user:users(full_name, avatar_url)
        `
        )
        .eq("scene_id", sceneId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      thoughts.value = data;
    } catch (error) {
      console.error("Error fetching thoughts:", error);
    }
  };

  // Add a text thought
  const addTextThought = async (
    sceneId: number,
    content: string,
    filmElements?: string[]
  ) => {
    try {
      const {
        data: { user },
      } = await $supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await $supabase
        .from("thoughts")
        .insert([
          {
            scene_id: sceneId,
            content,
            user_uid: user.id,
            film_elements: filmElements || [],
          },
        ])
        .select()
        .single();

      if (error) throw error;
      await fetchThoughts(sceneId);
      return data;
    } catch (error) {
      console.error("Error adding thought:", error);
      throw error;
    }
  };

  // Add a voice thought
  const addVoiceThought = async (
    sceneId: number,
    audioFile: File,
    filmElements?: string[],
    audioDuration?: number
  ) => {
    try {
      const {
        data: { user },
      } = await $supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // Upload audio file
      const fileName = `${sceneId}/voice_note_${user.id}_${Date.now()}.webm`;
      const bucketName = "voice-thoughts";
      const { error: uploadError } = await $supabase.storage
        .from(bucketName)
        .upload(fileName, audioFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: audioFile.type,
        });

      if (uploadError) throw uploadError;

      // Add thought with file path stored in voice_thought_filename
      const { data, error } = await $supabase
        .from("thoughts")
        .insert({
          scene_id: sceneId,
          voice_thought_filename: fileName,
          user_uid: user.id,
          film_elements: filmElements || [],
          audio_duration: audioDuration,
        })
        .select()
        .single();

      if (error) throw error;
      await fetchThoughts(sceneId);
      return data;
    } catch (error) {
      console.error("Error adding voice thought:", error);
      throw error;
    }
  };

  // Create a new scene (admin only)
  const createScene = async (sceneData: {
    date_featured: string;
    title: string;
    movie_title: string;
    scene_synopsis?: string;
    scene_explanation?: string;
  }) => {
    try {
      const { data, error } = await $supabase
        .from("scenes")
        .insert([
          {
            date_featured: sceneData.date_featured,
            title: sceneData.title,
            movie_title: sceneData.movie_title,
            scene_synopsis: sceneData.scene_synopsis || null,
            scene_explanation: sceneData.scene_explanation || null,
            image_url: `scenes/${sceneData.date_featured}.jpg`,
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error creating scene:", error);
      throw error;
    }
  };

  return {
    scenes,
    currentScene,
    thoughts,
    scenesLoading,
    fetchSceneByDate,
    addTextThought,
    addVoiceThought,
    createScene,
  };
};
