import type { Scene, SceneVote } from "~/types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";

export const useUpcomingScenes = () => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  // Fetch upcoming scenes with vote counts and user votes
  const fetchUpcomingScenes = async (): Promise<Scene[]> => {
    try {
      const { data, error } = await $supabase
        .from("scenes")
        .select(
          `
          *,
          scene_votes:scene_votes(
            vote_type,
            user_uid,
            user:users(full_name, avatar_url)
          )
        `
        )
        .eq("status", "upcoming")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Calculate vote counts and user votes
      return data.map((scene: any) => {
        const votes = scene.scene_votes || [];
        const upvotes = votes.filter((v: any) => v.vote_type === "upvote");
        const downvotes = votes.filter((v: any) => v.vote_type === "downvote");
        const userVote = user.value
          ? votes.find((v: any) => v.user_uid === user.value?.id)?.vote_type ||
            null
          : null;

        return {
          ...scene,
          upvote_count: upvotes.length,
          downvote_count: downvotes.length,
          vote_count: upvotes.length - downvotes.length,
          user_vote: userVote,
          scene_votes: votes,
        };
      });
    } catch (error) {
      console.error("Error fetching upcoming scenes:", error);
      throw error;
    }
  };

  // Fetch detailed scene with votes and users
  const fetchSceneWithVotes = async (
    sceneId: number
  ): Promise<{ scene: Scene; votes: SceneVote[] }> => {
    try {
      const { data: sceneData, error: sceneError } = await $supabase
        .from("scenes")
        .select("*")
        .eq("scene_id", sceneId)
        .single();

      if (sceneError) throw sceneError;

      const { data: votesData, error: votesError } = await $supabase
        .from("scene_votes")
        .select(
          `
          *,
          user:users(full_name, avatar_url, auth_uid)
        `
        )
        .eq("scene_id", sceneId)
        .order("created_at", { ascending: false });

      if (votesError) throw votesError;

      const votes = votesData || [];
      const upvotes = votes.filter((v) => v.vote_type === "upvote");
      const downvotes = votes.filter((v) => v.vote_type === "downvote");
      const userVote = user.value
        ? votes.find((v) => v.user_uid === user.value?.id)?.vote_type || null
        : null;

      const scene = {
        ...sceneData,
        upvote_count: upvotes.length,
        downvote_count: downvotes.length,
        vote_count: upvotes.length - downvotes.length,
        user_vote: userVote,
      };

      return { scene, votes };
    } catch (error) {
      console.error("Error fetching scene with votes:", error);
      throw error;
    }
  };

  // Vote for a scene
  const voteForScene = async (
    sceneId: number,
    voteType: "upvote" | "downvote"
  ) => {
    if (!user.value) throw new Error("User not authenticated");

    try {
      const { error } = await $supabase.from("scene_votes").upsert(
        {
          scene_id: sceneId,
          user_uid: user.value.id,
          vote_type: voteType,
        },
        {
          ignoreDuplicates: false,
          onConflict: "scene_id,user_uid",
        }
      );

      if (error) throw error;
    } catch (error) {
      console.error("Error voting for scene:", error);
      throw error;
    }
  };

  // Remove vote
  const removeVote = async (sceneId: number) => {
    if (!user.value) throw new Error("User not authenticated");

    try {
      const { error } = await $supabase
        .from("scene_votes")
        .delete()
        .eq("scene_id", sceneId)
        .eq("user_uid", user.value.id);

      if (error) throw error;
      toast.add({
        title: "Vote removed!",
        description: `You removed your vote for this scene.`,
        icon: "i-heroicons-check-circle",
      });
    } catch (error) {
      console.error("Error removing vote:", error);
      throw error;
    }
  };

  // Update scene status (admin only)
  const updateSceneStatus = async (
    sceneId: number,
    status: "upcoming" | "featured" | "retired",
    dateFeatured?: string
  ) => {
    try {
      const updates: any = { status };
      if (status === "featured" && dateFeatured) {
        updates.date_featured = dateFeatured;
      }

      const { error } = await $supabase
        .from("scenes")
        .update(updates)
        .eq("scene_id", sceneId);

      if (error) throw error;
    } catch (error) {
      console.error("Error updating scene status:", error);
      throw error;
    }
  };

  // Create new upcoming scene
  const createUpcomingScene = async (sceneData: {
    title: string;
    movie_title: string;
    scene_synopsis: string;
    scene_explanation?: string;
    scene_public_id?: string;
  }) => {
    try {
      const { data, error } = await $supabase
        .from("scenes")
        .insert([
          {
            ...sceneData,
            status: "upcoming",
            date_featured: null, // Will be set when promoted to featured
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error creating upcoming scene:", error);
      throw error;
    }
  };

  // React Query hooks
  const { data: upcomingScenes, isLoading: upcomingScenesLoading } = useQuery({
    queryKey: ["upcomingScenes"],
    queryFn: fetchUpcomingScenes,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Mutations
  const voteMutation = useMutation({
    mutationFn: ({
      sceneId,
      voteType,
    }: {
      sceneId: number;
      voteType: "upvote" | "downvote";
    }) => voteForScene(sceneId, voteType),
    onSuccess: (error, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["upcomingScenes"] });
      queryClient.invalidateQueries({ queryKey: ["sceneWithVotes"] });
      toast.add({
        title: "Vote recorded!",
        description: `You voted "${variables.voteType}" for this scene.`,
        icon: "i-heroicons-check-circle",
      });
    },
    onError: (error) => {
      toast.add({
        title: "Error",
        description: "Failed to record your vote. Please try again.",
        icon: "i-heroicons-exclamation-triangle",
      });
    },
  });

  const removeVoteMutation = useMutation({
    mutationFn: (sceneId: number) => removeVote(sceneId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["upcomingScenes"] });
      queryClient.invalidateQueries({ queryKey: ["sceneWithVotes"] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      sceneId,
      status,
      dateFeatured,
    }: {
      sceneId: number;
      status: "upcoming" | "featured" | "retired";
      dateFeatured?: string;
    }) => updateSceneStatus(sceneId, status, dateFeatured),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["upcomingScenes"] });
      queryClient.invalidateQueries({ queryKey: ["sceneWithVotes"] });
      queryClient.invalidateQueries({ queryKey: ["scenes"] });
    },
  });

  const createSceneMutation = useMutation({
    mutationFn: createUpcomingScene,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["upcomingScenes"] });
    },
  });

  return {
    upcomingScenes,
    upcomingScenesLoading,
    fetchSceneWithVotes,
    voteForScene: voteMutation.mutate,
    removeVoteFromScene: removeVoteMutation.mutate,
    updateStatus: updateStatusMutation.mutate,
    createScene: createSceneMutation.mutate,
    isVoting: voteMutation.isPending,
    isRemovingVote: removeVoteMutation.isPending,
    isUpdatingStatus: updateStatusMutation.isPending,
    isCreatingScene: createSceneMutation.isPending,
  };
};
