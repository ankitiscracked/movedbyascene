import type { Thought, Favorite } from "~/types";

export const useThoughts = () => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();
  const thoughts = ref<Thought[]>([]);
  const userFavorites = ref<Favorite[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Fetch thoughts for a specific scene
  const fetchThoughts = async (sceneId: string) => {
    loading.value = true;
    error.value = null;

    try {
      let query = $supabase
        .from("thoughts")
        .select(
          `
          *,
          user:users(username, avatar_url)
        `
        )
        .eq("scene_id", sceneId)
        .order("created_at", { ascending: false });

      const { data, error: supabaseError } = await query;

      if (supabaseError) throw supabaseError;

      // If user is logged in, check which thoughts are favorited
      let processedThoughts = [...data] as Thought[];

      if (user.value) {
        // Fetch user's favorites
        const { data: favoritesData } = await $supabase
          .from("favorites")
          .select("thought_id")
          .eq("user_id", user.value.id);

        // Mark thoughts as favorited if they exist in user's favorites
        if (favoritesData && favoritesData.length > 0) {
          const favoriteIds = favoritesData.map((fav) => fav.thought_id);
          processedThoughts = processedThoughts.map((thought) => ({
            ...thought,
            is_favorited: favoriteIds.includes(thought.thought_id.toString()),
          }));
        }
      }

      thoughts.value = processedThoughts;
      return processedThoughts;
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
    filmElements?: string[],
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
        film_elements: filmElements,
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
    filmElements?: string[],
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
        film_elements: filmElements,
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

  // Get thoughts by film element
  const getThoughtsByFilmElement = async (element: string) => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: supabaseError } = await $supabase
        .from("thoughts")
        .select(
          `
          *,
          scene:scenes(title, movie_title, date_featured),
          user:users(full_name, avatar_url, auth_uid)
        `
        )
        .contains("film_elements", [element])
        .order("created_at", { ascending: false });

      if (supabaseError) throw supabaseError;

      return data;
    } catch (err: any) {
      console.error("Error fetching thoughts by film element:", err);
      error.value = err.message;
      return [];
    } finally {
      loading.value = false;
    }
  };

  // Toggle favorite status for a thought
  const toggleFavoriteThought = async (thoughtId: string) => {
    if (!user.value) {
      error.value = "You must be logged in to favorite a thought";
      return null;
    }

    loading.value = true;
    error.value = null;

    const tableName = "favorite_thoughts";
    try {
      // Check if the thought is already favorited
      const { data: existingFavorite, error: checkError } = await $supabase
        .from(tableName)
        .select("id")
        .eq("user_uid", user.value.id)
        .eq("thought_id", thoughtId)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existingFavorite) {
        // If already favorited, remove it
        const { error: deleteError } = await $supabase
          .from(tableName)
          .delete()
          .eq("id", existingFavorite.id);

        if (deleteError) throw deleteError;

        // Update local state
        userFavorites.value = userFavorites.value.filter(
          (fav) => fav.thought_id !== thoughtId
        );

        // Update the thought's is_favorited status
        const thoughtIndex = thoughts.value.findIndex(
          (t) => t.thought_id.toString() === thoughtId
        );
        if (thoughtIndex !== -1) {
          thoughts.value[thoughtIndex].is_favorited = false;
        }

        return { favorited: false };
      } else {
        // If not favorited, add it
        const { data: newFavorite, error: insertError } = await $supabase
          .from(tableName)
          .insert({
            user_uid: user.value.id,
            thought_id: thoughtId,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        // Update local state
        userFavorites.value.push(newFavorite as Favorite);

        // Update the thought's is_favorited status
        const thoughtIndex = thoughts.value.findIndex(
          (t) => t.thought_id.toString() === thoughtId
        );
        if (thoughtIndex !== -1) {
          thoughts.value[thoughtIndex].is_favorited = true;
        }

        return { favorited: true };
      }
    } catch (err: any) {
      console.error("Error toggling favorite:", err);
      error.value = err.message;
      return null;
    } finally {
      loading.value = false;
    }
  };

  // Fetch user's favorite thoughts
  const fetchUserFavorites = async (userId: string) => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: supabaseError } = await $supabase
        .from("favorite_thoughts")
        .select(
          `
          *,
          thought:thoughts(
            *,
            user:users(full_name, avatar_url)
          )
        `
        )
        .eq("user_uid", userId)
        .order("created_at", { ascending: false });

      if (supabaseError) throw supabaseError;

      // Extract the thought objects from the nested data and add is_favorited flag
      const favoriteThoughts = data.map((item) => ({
        ...item.thought,
        is_favorited: true,
      })) as Thought[];

      if (userId === user.value?.id) {
        userFavorites.value = data as Favorite[];
      }

      return favoriteThoughts;
    } catch (err: any) {
      console.error("Error fetching user favorites:", err);
      error.value = err.message;
      return [];
    } finally {
      loading.value = false;
    }
  };

  // Fetch thoughts by a specific user
  const fetchUserThoughts = async (userId: string) => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: supabaseError } = await $supabase
        .from("thoughts")
        .select(
          `
          *,
          user:users(full_name, avatar_url)
        `
        )
        .eq("user_uid", userId)
        .order("created_at", { ascending: false });

      if (supabaseError) throw supabaseError;

      // If the current user is viewing, check which thoughts are favorited
      let processedThoughts = [...data] as Thought[];

      if (user.value) {
        // Fetch user's favorites
        const { data: favoritesData } = await $supabase
          .from("favorites")
          .select("thought_id")
          .eq("user_id", user.value.id);

        // Mark thoughts as favorited if they exist in user's favorites
        if (favoritesData && favoritesData.length > 0) {
          const favoriteIds = favoritesData.map((fav) => fav.thought_id);
          processedThoughts = processedThoughts.map((thought) => ({
            ...thought,
            is_favorited: favoriteIds.includes(thought.thought_id.toString()),
          }));
        }
      }

      return processedThoughts;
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
    userFavorites,
    loading,
    error,
    fetchThoughts,
    addThought,
    updateThought,
    deleteThought,
    getUserThoughts,
    getThoughtsByFilmElement,
    toggleFavoriteThought,
    fetchUserFavorites,
    fetchUserThoughts,
  };
};
