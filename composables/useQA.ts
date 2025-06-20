import type { SceneQuestion, SceneAnswer } from "~/types";

export const useQA = () => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Fetch Q&A threads for a specific scene
  const fetchQAThreads = async (sceneId: string) => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: supabaseError } = await $supabase
        .from("scene_qa_questions")
        .select(
          `
          *,
          user:users(user_id, full_name, avatar_url),
          answers:scene_qa_answers(
            *,
            user:users(user_id, full_name, avatar_url)
          )
        `
        )
        .eq("scene_id", sceneId)
        .order("created_at", { ascending: false });

      if (supabaseError) throw supabaseError;

      return data as SceneQuestion[];
    } catch (err: any) {
      console.error("Error fetching Q&A threads:", err);
      error.value = err.message;
      return [];
    } finally {
      loading.value = false;
    }
  };

  // Add a new question
  const addQuestion = async (sceneId: string, question: string) => {
    if (!user.value) {
      error.value = "You must be logged in to ask a question";
      return null;
    }

    loading.value = true;
    error.value = null;

    try {
      const newQuestion = {
        scene_id: sceneId,
        user_uid: user.value.id,
        question_text: question,
      };

      const { data, error: supabaseError } = await $supabase
        .from("scene_qa_questions")
        .insert(newQuestion)
        .select(
          `
          *,
          user:users(user_id, full_name, avatar_url)
        `
        )
        .single();

      if (supabaseError) throw supabaseError;

      return data as SceneQuestion;
    } catch (err: any) {
      console.error("Error adding question:", err);
      error.value = err.message;
      return null;
    } finally {
      loading.value = false;
    }
  };

  // Add an answer to a question
  const addAnswer = async (questionId: string, answer: string) => {
    if (!user.value) {
      error.value = "You must be logged in to answer a question";
      return null;
    }

    loading.value = true;
    error.value = null;

    try {
      const newAnswer = {
        scene_question_id: questionId,
        user_uid: user.value.id,
        answer_text: answer,
      };

      const { data, error: supabaseError } = await $supabase
        .from("scene_qa_answers")
        .insert(newAnswer)
        .select(
          `
          *,
          user:users(user_id, full_name, avatar_url)
        `
        )
        .single();

      if (supabaseError) throw supabaseError;

      return data as SceneAnswer;
    } catch (err: any) {
      console.error("Error adding answer:", err);
      error.value = err.message;
      return null;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    error,
    fetchQAThreads,
    addQuestion,
    addAnswer,
  };
};
