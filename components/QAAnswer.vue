<template>
  <div
    :id="`answer-id-${answer.answer_id}`"
    :key="answer.answer_id"
    class="p-3 rounded-lg bg-stone-50 border-1 border-stone-200 dark:bg-stone-700"
  >
    <div class="flex items-start gap-3">
      <UAvatar :src="profilePictureUrl" />
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-1">
          <span class="font-medium text-stone-800 dark:text-stone-200">
            {{ answer.user.full_name }}
          </span>
          <span class="text-sm text-stone-500 dark:text-stone-400">
            {{ formatRelativeTime(answer.created_at) }}
          </span>
        </div>
        <p class="text-stone-700 dark:text-stone-300">
          {{ answer.answer_text }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SceneAnswer } from "~/types";
const props = defineProps<{ answer: SceneAnswer }>();

const { profilePictureUrl } = useUserDetails(props.answer.user_uid);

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
