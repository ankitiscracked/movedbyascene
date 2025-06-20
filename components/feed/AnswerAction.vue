<template>
  <div class="space-y-3">
    <!-- Answer content -->
    <div class="rounded-lg p-2 text-stone-700 border border-stone-100">
      <div class="text-stone-500 mb-1">
        <div
          class="p-1 mb-3 border-l-4 rounded-lg bg-stone-50 dark:bg-stone-800 border-stone-400"
        >
          <p
            class="bg-stone-50 rounded-lg p-2 italic text-stone-600 dark:text-stone-400"
          >
            {{ action.metadata.question_text }}
          </p>
        </div>
        Answer:
      </div>
      {{ action.metadata.answer_text }}
    </div>

    <!-- Action buttons -->
    <div class="flex items-center gap-2 mt-2">
      <button
        class="cursor-pointer hover:underline text-sm centered gap-2 font-medium text-stone-500"
        @click="navigateToAction(props.action)"
      >
        Go to answer
        <UIcon name="i-ph-arrow-square-out" />
      </button>
      <UButton
        size="md"
        variant="ghost"
        @click="shareAction(props.action, toast)"
        class="cursor-pointer text-stone-500"
      >
        Share
        <UIcon name="i-ph-share" />
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FeedItem } from "~/types";
import { navigateToAction, shareAction } from "~/utils/functions";

interface Props {
  action: FeedItem;
}

const props = defineProps<Props>();
const toast = useToast();
</script>
