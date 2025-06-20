import { useQuery } from "@tanstack/vue-query";
import dayjs from "dayjs";
import type {
  FeedItem,
  SceneAnswer,
  SceneQuestion,
  SceneQuickReaction,
  Thought,
} from "~/types/index";
import { getPromptText } from "~/utils/functions";

const usersSelectQueryPart = `
user:users(
      user_id,
      full_name,
      avatar_url,
      auth_uid,
      created_at,
      film_watching_reason
    )
    `;

const scenesSelectQueryPart = `
scene:scenes(
      scene_id,
      title,
      movie_title,
      scene_synopsis,
      date_featured,
      scene_public_id
    )
    `;

const thoughtsSelectQuery = `
      thought_id,
      content,
      film_elements,
      prompt_id,
      voice_thought_filename,
      audio_duration,
      created_at,
      ${usersSelectQueryPart},
      ${scenesSelectQueryPart}
    `;

const reactionsSelectQuery = `
      reaction_id,
      reaction_name,
      created_at,
      ${usersSelectQueryPart},
      ${scenesSelectQueryPart}
    `;

const questionsSelectQuery = `
      question_id,
      question_text,
      created_at,
      ${usersSelectQueryPart},
      ${scenesSelectQueryPart}
    `;

const answersSelectQuery = `
      answer_id,
      answer_text,
      created_at,
      question:scene_qa_questions(question_text),
      ${usersSelectQueryPart},
      ${scenesSelectQueryPart}
    `;

// Query functions
const fetchThoughts = async (
  $supabase: any,
  startDate: Date,
  endDate: Date
) => {
  const { data, error } = await $supabase
    .from("thoughts")
    .select(thoughtsSelectQuery)
    .gte("created_at", startDate.toISOString())
    .lte("created_at", endDate.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Thought[];
};

const fetchReactions = async (
  $supabase: any,
  startDate: Date,
  endDate: Date
) => {
  const { data, error } = await $supabase
    .from("scene_reactions")
    .select(reactionsSelectQuery)
    .gte("created_at", startDate.toISOString())
    .lte("created_at", endDate.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as SceneQuickReaction[];
};

const fetchQuestions = async (
  $supabase: any,
  startDate: Date,
  endDate: Date
) => {
  const { data, error } = await $supabase
    .from("scene_qa_questions")
    .select(questionsSelectQuery)
    .gte("created_at", startDate.toISOString())
    .lte("created_at", endDate.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as SceneQuestion[];
};

const fetchAnswers = async ($supabase: any, startDate: Date, endDate: Date) => {
  const { data, error } = await $supabase
    .from("scene_qa_answers")
    .select(answersSelectQuery)
    .gte("created_at", startDate.toISOString())
    .lte("created_at", endDate.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as SceneAnswer[];
};

// Transformer functions
const transformThoughtToFeedItem = (thought: Thought): FeedItem => ({
  id: thought.thought_id.toString(),
  type: "thought",
  user: {
    full_name: thought.user.full_name,
    auth_uid: thought.user.auth_uid,
    created_at: thought.user.created_at,
    film_watching_reason: thought.user.film_watching_reason,
  },
  scene: {
    ...thought.scene,
    scene_synopsis: thought.scene.scene_synopsis,
  },
  created_at: thought.created_at,
  metadata: {
    thought_content: thought.content,
    film_elements: thought.film_elements,
    thought_prompt: thought.prompt_id
      ? getPromptText(thought.prompt_id)!
      : undefined,
    audio_url: thought.voice_thought_filename
      ? `${VOICE_THOUGHT_BUCKET_BASE_URL}/${thought.voice_thought_filename}`
      : undefined,
    audio_duration: thought.audio_duration,
  },
});

const transformReactionToFeedItem = (
  reaction: SceneQuickReaction
): FeedItem => ({
  id: reaction.reaction_id,
  type: "reaction",
  user: {
    full_name: reaction.user.full_name,
    auth_uid: reaction.user.auth_uid,
    created_at: reaction.created_at,
    film_watching_reason: undefined,
  },
  scene: {
    ...reaction.scene,
    scene_synopsis: reaction.scene.scene_synopsis,
  },
  created_at: reaction.created_at,
  metadata: {
    reaction_type: reaction.reaction_name,
  },
});

const transformQuestionToFeedItem = (question: SceneQuestion): FeedItem => ({
  id: question.question_id,
  type: "question",
  user: {
    full_name: question.user.full_name,
    auth_uid: question.user.auth_uid,
    created_at: question.user.created_at,
    film_watching_reason: question.user.film_watching_reason,
  },
  scene: {
    ...question.scene,
    scene_synopsis: question.scene.scene_synopsis,
  },
  created_at: question.created_at,
  metadata: {
    question_text: question.question_text,
  },
});

const transformAnswerToFeedItem = (answer: SceneAnswer): FeedItem => ({
  id: answer.answer_id,
  type: "answer",
  user: {
    full_name: answer.user.full_name,
    auth_uid: answer.user.auth_uid,
    created_at: answer.user.created_at,
    film_watching_reason: answer.user.film_watching_reason,
  },
  scene: {
    ...answer.scene,
    scene_synopsis: answer.scene.scene_synopsis,
  },
  created_at: answer.created_at,
  metadata: {
    answer_text: answer.answer_text,
    question_text: answer.question.question_text,
  },
});

interface PaginationParams {
  cursor?: string;
  limit?: number;
}

export interface PaginatedResponse {
  items: FeedItem[];
  nextCursor?: string;
  hasMore: boolean;
}

export const useCommunityFeed = () => {
  const { $supabase } = useNuxtApp();
  const fetchFeedWithPagination = async (
    $supabase: any,
    { cursor, limit = 20 }: PaginationParams = {}
  ): Promise<PaginatedResponse> => {
    const fetchFromTable = async <T>(
      table: string,
      select: string,
      transform: (item: T) => FeedItem
    ) => {
      let query = $supabase
        .from(table)
        .select(select)
        .order("created_at", { ascending: false })
        .limit(limit + 1);

      if (cursor) {
        query = query.lt("created_at", cursor);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data as T[]).map(transform);
    };

    const [thoughts, reactions, questions, answers] = await Promise.all([
      fetchFromTable<Thought>(
        "thoughts",
        thoughtsSelectQuery,
        transformThoughtToFeedItem
      ),
      fetchFromTable<SceneQuickReaction>(
        "scene_reactions",
        reactionsSelectQuery,
        transformReactionToFeedItem
      ),
      fetchFromTable<SceneQuestion>(
        "scene_qa_questions",
        questionsSelectQuery,
        transformQuestionToFeedItem
      ),
      fetchFromTable<SceneAnswer>(
        "scene_qa_answers",
        answersSelectQuery,
        transformAnswerToFeedItem
      ),
    ]);

    const allItems = [...thoughts, ...reactions, ...questions, ...answers].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const items = allItems.slice(0, limit);
    const hasMore = allItems.length > limit;
    const nextCursor = items[items.length - 1]?.created_at;

    return {
      items,
      nextCursor,
      hasMore,
    };
  };

  const fetchFeedBetweenDates = async (startDate: Date, endDate: Date) => {
    const [thoughts, reactions, questions, answers] = await Promise.all([
      fetchThoughts($supabase, startDate, endDate),
      fetchReactions($supabase, startDate, endDate),
      fetchQuestions($supabase, startDate, endDate),
      fetchAnswers($supabase, startDate, endDate),
    ]);

    const feedItems: FeedItem[] = [
      ...thoughts.map(transformThoughtToFeedItem),
      ...reactions.map(transformReactionToFeedItem),
      ...questions.map(transformQuestionToFeedItem),
      ...answers.map(transformAnswerToFeedItem),
    ];

    return feedItems.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  };

  const useDailyFeed = (date: string | Ref<string>, options?: any) => {
    const dateValue = unref(date);
    return useQuery<FeedItem[]>({
      queryKey: ["feed", dateValue],
      queryFn: () => {
        const startDate = dayjs(dateValue).startOf("day").toDate();
        const endDate = dayjs(dateValue).endOf("day").toDate();
        return fetchFeedBetweenDates(startDate, endDate);
      },
      staleTime: 1000 * 60 * 5, // 5 minutes
      ...options,
    });
  };

  const useFeedUpdates = (since: string | Ref<string>) => {
    const sinceValue = unref(since);
    return useQuery<FeedItem[]>({
      queryKey: ["feed", "updates", sinceValue],
      queryFn: () => {
        const startDate = dayjs(sinceValue).toDate();
        return fetchFeedBetweenDates(startDate, new Date());
      },
      refetchInterval: 30000, // Poll every 30 seconds
      staleTime: 0, // Always consider updates stale
      enabled: !!sinceValue,
    });
  };

  return {
    fetchFeedBetweenDates,
    fetchFeedWithPagination: (params: PaginationParams = {}) =>
      fetchFeedWithPagination($supabase, params),
  };
};
