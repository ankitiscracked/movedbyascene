import type { Scene, Thought } from "~/types";
import { useQuery } from "@tanstack/vue-query";

export const useScenes = () => {
  const { $supabase } = useNuxtApp();
  const currentScene = ref<Scene | null>(null);
  const thoughts = ref<Thought[]>([]);

  const { data: scenes, isLoading: loading } = useQuery({
    queryKey: ["scenes"],
    queryFn: () => fetchScenes(),
    staleTime: 1000 * 60, // 5 minutes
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
      // First check if scene image exists in bucket
      const imageFileName = `${date}.jpg`; // Assuming jpg format, adjust if needed
      const { data: fileExists, error: fileError } = await $supabase.storage
        .from("scenes")
        .list("", { search: imageFileName });

      // If no image found for this date, return null scene to trigger empty state
      if (fileError || !fileExists || fileExists.length === 0) {
        console.log(`No scene image found for date: ${date}`);
        return { currentScene: null, thoughts: [] };
      }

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
        // If no database record found, still return null to show empty state
        console.log(`No scene data found in database for date: ${date}`);
        return { currentScene: null, thoughts: [] };
      }

      // Generate signed URL for scene image
      const { data: signedUrlData } = await $supabase.storage
        .from("scenes")
        .createSignedUrl(imageFileName, 3600); // 1 hour expiry

      // Update the scene data with the signed URL
      if (signedUrlData?.signedUrl) {
        data.image_url = signedUrlData.signedUrl;
      }

      // Generate signed URLs for voice thoughts
      const processedThoughts = await Promise.all(
        (data?.thoughts || []).map(async (thought: any) => {
          if (thought.voice_thought_filename) {
            try {
              const { data: audioSignedUrlData } = await $supabase.storage
                .from("voice-thoughts")
                .createSignedUrl(thought.voice_thought_filename, 3600); // 1 hour expiry

              if (audioSignedUrlData?.signedUrl) {
                thought.audio_url = audioSignedUrlData.signedUrl;
              }
            } catch (urlError) {
              console.error("Error generating signed URL for audio:", urlError);
            }
          }
          return thought;
        })
      );

      return { currentScene: data, thoughts: processedThoughts };
    } catch (error) {
      console.error("Error fetching scene:", error);
      // Return null scene on any error to show empty state
      return { currentScene: null, thoughts: [] };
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

      // Generate signed URLs for voice thoughts
      const processedThoughts = await Promise.all(
        data.map(async (thought) => {
          if (thought.voice_thought_filename) {
            try {
              const { data: signedUrlData } = await $supabase.storage
                .from("voice-thoughts")
                .createSignedUrl(thought.voice_thought_filename, 3600); // 1 hour expiry

              if (signedUrlData?.signedUrl) {
                thought.audio_url = signedUrlData.signedUrl;
              }
            } catch (urlError) {
              console.error("Error generating signed URL for audio:", urlError);
            }
          }
          return thought;
        })
      );

      thoughts.value = processedThoughts;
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

  return {
    scenes,
    currentScene,
    thoughts,
    loading,
    fetchSceneByDate,
    addTextThought,
    addVoiceThought,
  };
};
