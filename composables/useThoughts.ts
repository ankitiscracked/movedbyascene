import type { Thought } from "~/types";

export const useThoughts = () => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();
  const thoughts = ref<Thought[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Fetch thoughts for a specific scene
  const fetchThoughts = async (sceneId: string) => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: supabaseError } = await $supabase
        .from("thoughts")
        .select("*")
        .eq("scene_id", sceneId)
        .order("created_at", { ascending: false });

      if (supabaseError) throw supabaseError;

      thoughts.value = data as Thought[];
      return data;
    } catch (err: any) {
      console.error("Error fetching thoughts:", err);
      error.value = err.message;
      return [];
    } finally {
      loading.value = false;
    }
  };

  // Add a new thought
  const addThought = async (
    sceneId: string,
    content: string,
    audioUrl?: string
  ) => {
    if (!user.value) {
      error.value = "You must be logged in to add a thought";
      return null;
    }

    loading.value = true;
    error.value = null;

    try {
      const newThought = {
        scene_id: sceneId,
        user_uid: user.value.id,
        content,
        audio_url: audioUrl,
      };

      const { data, error: supabaseError } = await $supabase
        .from("thoughts")
        .insert(newThought)
        .select()
        .single();

      if (supabaseError) throw supabaseError;

      // Update local thoughts array with the new thought
      thoughts.value = [data as Thought, ...thoughts.value];
      return data;
    } catch (err: any) {
      console.error("Error adding thought:", err);
      error.value = err.message;
      return null;
    } finally {
      loading.value = false;
    }
  };

  // Update an existing thought
  const updateThought = async (
    id: string,
    content: string,
    audioUrl?: string
  ) => {
    if (!user.value) {
      error.value = "You must be logged in to update a thought";
      return null;
    }

    loading.value = true;
    error.value = null;

    try {
      const updates = {
        content,
        audio_url: audioUrl,
      };

      const { data, error: supabaseError } = await $supabase
        .from("thoughts")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.value.id) // Ensure the user can only update their own thoughts
        .select()
        .single();

      if (supabaseError) throw supabaseError;

      // Update the thought in the local array
      const index = thoughts.value.findIndex((t) => t.thought_id === id);
      if (index !== -1) {
        thoughts.value[index] = data as Thought;
      }

      return data;
    } catch (err: any) {
      console.error("Error updating thought:", err);
      error.value = err.message;
      return null;
    } finally {
      loading.value = false;
    }
  };

  // Delete a thought
  const deleteThought = async (id: string) => {
    if (!user.value) {
      error.value = "You must be logged in to delete a thought";
      return false;
    }

    loading.value = true;
    error.value = null;

    try {
      const { error: supabaseError } = await $supabase
        .from("thoughts")
        .delete()
        .eq("id", id)
        .eq("user_id", user.value.id); // Ensure the user can only delete their own thoughts

      if (supabaseError) throw supabaseError;

      // Remove the thought from the local array
      thoughts.value = thoughts.value.filter((t) => t.thought_id !== id);

      return true;
    } catch (err: any) {
      console.error("Error deleting thought:", err);
      error.value = err.message;
      return false;
    } finally {
      loading.value = false;
    }
  };

  // Get a user's thoughts
  const getUserThoughts = async (userId: string) => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: supabaseError } = await $supabase
        .from("thoughts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (supabaseError) throw supabaseError;

      return data as Thought[];
    } catch (err: any) {
      console.error("Error fetching user thoughts:", err);
      error.value = err.message;
      return [];
    } finally {
      loading.value = false;
    }
  };

  return {
    thoughts,
    loading,
    error,
    fetchThoughts,
    addThought,
    updateThought,
    deleteThought,
    getUserThoughts,
  };
};
