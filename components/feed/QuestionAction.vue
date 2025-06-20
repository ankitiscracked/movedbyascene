<template>
  <div class="space-y-3">
    <!-- Question content -->
    <div
      class="bg-stone-50 rounded-lg p-2 text-stone-700 border border-stone-100"
    >
      <div class="font-medium text-sm mb-1 text-stone-500">Question:</div>
      {{ action.metadata.question_text }}
    </div>

    <!-- Action buttons -->
    <div class="flex items-center gap-2 mt-2">
      <button
        @click="navigateToAction(props.action)"
        class="cursor-pointer hover:underline text-sm centered gap-2 font-medium text-stone-500"
      >
        Go to question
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
