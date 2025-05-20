import type { Scene, Thought } from "~/types";

export const useScenes = () => {
  const { $supabase } = useNuxtApp();
  const scenes = ref<Scene[]>([]);
  const currentScene = ref<Scene | null>(null);
  const thoughts = ref<Thought[]>([]);
  const loading = ref(false);

  // Fetch all scenes
  const fetchScenes = async () => {
    try {
      loading.value = true;
      const { data, error } = await $supabase
        .from("scenes")
        .select("*")
        .order("date_featured", { ascending: false });

      if (error) throw error;
      scenes.value = data;
    } catch (error) {
      console.error("Error fetching scenes:", error);
    } finally {
      loading.value = false;
    }
  };

  // Fetch scene by date
  const fetchSceneByDate = async (date: string) => {
    try {
      loading.value = true;
      const { data, error } = await $supabase
        .from("scenes")
        .select("*")
        .eq("date_featured", date)
        .single();

      if (error) {
        // Reset currentScene and thoughts when no scene is found
        currentScene.value = null;
        thoughts.value = [];
        throw error;
      }
      
      currentScene.value = data;
      await fetchThoughts(data.scene_id);
    } catch (error) {
      console.error("Error fetching scene:", error);
    } finally {
      loading.value = false;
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
  const addTextThought = async (sceneId: number, content: string, filmElements?: string[]) => {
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
  const addVoiceThought = async (sceneId: number, audioFile: File, filmElements?: string[]) => {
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

      // Get public URL
      const {
        data: { publicUrl },
      } = $supabase.storage.from(bucketName).getPublicUrl(fileName);

      // Add thought with audio URL
      const { data, error } = await $supabase
        .from("thoughts")
        .insert({
          scene_id: sceneId,
          audio_url: publicUrl,
          user_uid: user.id,
          film_elements: filmElements || [],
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
    fetchScenes,
    fetchSceneByDate,
    fetchThoughts,
    addTextThought,
    addVoiceThought,
  };
};
