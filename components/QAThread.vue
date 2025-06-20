<template>
  <div
    :id="`question-id-${thread.question_id}`"
    class="p-4 bg-white border-[1.5px] rounded-lg dark:bg-stone-800 border-stone-200"
  >
    <!-- Question -->
    <div class="">
      <div class="flex flex-col gap-2">
        <div class="flex items-start gap-3">
          <UAvatar :src="profilePictureUrl" />
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-medium text-stone-800 dark:text-stone-200">
                {{ thread.user.full_name }}
              </span>
              <span class="text-sm text-stone-500 dark:text-stone-400">
                {{ formatRelativeTime(thread.created_at) }}
              </span>
            </div>
            <p class="text-stone-700 dark:text-stone-300">
              {{ thread.question_text }}
            </p>
            <SceneQAAnswerInput :thread="thread" class="mt-2" />
          </div>
        </div>
      </div>
    </div>

    <!-- Answers -->
    <div
      v-if="thread.answers && thread.answers.length > 0"
      class="mt-4 ml-6 space-y-3"
    >
      <template v-for="answer in thread.answers" :key="answer.answer_id">
        <QAAnswer :answer="answer" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SceneQuestion } from "~/types";

const props = defineProps<{ thread: SceneQuestion }>();
const { profilePictureUrl } = useUserDetails(props.thread.user_uid);

const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

  if (diffInMinutes < 1) return "just now";
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
};
</script>
