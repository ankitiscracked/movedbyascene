<template>
  <div class="">
    <!-- Loading State -->
    <div
      v-if="isLoading"
      class="space-y-8 divide-stone-200 dark:divide-stone-700"
    >
      <!-- First Skeleton -->
      <div
        v-for="i in 3"
        :key="i"
        class="p-6 rounded-lg border border-stone-200 dark:border-stone-700"
      >
        <div class="flex items-start gap-4">
          <!-- Avatar skeleton -->
          <div
            class="w-10 h-10 rounded-full bg-stone-200 dark:bg-stone-700 animate-pulse"
          ></div>
          <div class="flex-1 space-y-3">
            <!-- User info skeleton -->
            <div class="flex items-center gap-2">
              <div
                class="h-4 w-24 bg-stone-200 dark:bg-stone-700 rounded animate-pulse"
              ></div>
              <div
                class="h-3 w-16 bg-stone-200 dark:bg-stone-700 rounded animate-pulse"
              ></div>
            </div>
            <!-- Question skeleton -->
            <div class="space-y-2">
              <div
                class="h-4 w-full bg-stone-200 dark:bg-stone-700 rounded animate-pulse"
              ></div>
              <div
                class="h-4 w-3/4 bg-stone-200 dark:bg-stone-700 rounded animate-pulse"
              ></div>
            </div>
            <!-- Action buttons skeleton -->
            <div class="flex items-center gap-4 pt-2">
              <div
                class="h-8 w-24 bg-stone-200 dark:bg-stone-700 rounded animate-pulse"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="!qaThreads || qaThreads.length === 0"
      class="py-16 flex flex-col centered gap-2"
    >
      <UIcon name="i-ph-question" class="w-12 h-12 text-stone-400" />
      <h3 class="text-xl font-medium dark:text-stone-300">No questions yet</h3>
      <p class="text-stone-500">
        Curious about this scene? Be the first to ask a question.
      </p>
    </div>

    <!-- Q&A Threads -->
    <div v-else class="space-y-8 divide-stone-200 dark:divide-stone-700">
      <template v-for="thread in qaThreads" :key="thread.question_id">
        <QAThread :thread="thread" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SceneQuestion } from "~/types";

const props = defineProps<{
  qaThreads: SceneQuestion[];
  isLoading: boolean;
}>();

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
