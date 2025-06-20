<template>
  <div class="space-y-3">
    <!-- Reaction content -->
    <div class="flex items-center gap-2 text-stone-600">
      <span>Found it</span>
      <span
        class="py-1.5 flex px-3 rounded-full bg-stone-100 text-stone-600 font-[500] text-sm gap-2"
      >
        <span>
          {{ action.metadata.reaction_type }}
        </span>
        <span>
          {{ getReactionEmoji(action.metadata.reaction_type || "") }}
        </span>
      </span>
    </div>

    <!-- Action button -->
    <div class="flex items-center gap-2 mt-2">
      <button
        @click="navigateToAction(props.action)"
        class="cursor-pointer hover:underline text-sm centered gap-2 font-medium text-stone-500"
      >
        Go to scene
        <UIcon name="i-ph-arrow-square-out" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FeedItem } from "~/types";
import { getReactionEmoji, navigateToAction } from "~/utils/functions";

interface Props {
  action: FeedItem;
}

const props = defineProps<Props>();
</script>
