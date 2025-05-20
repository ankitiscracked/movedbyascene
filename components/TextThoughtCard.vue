<template>
  <UCard class="h-full border-[1.5px] border-stone-200">
    <template #header>
      <div class="flex items-center gap-2">
        <UAvatar :src="thought.user.avatar_url" :alt="thought.user.username" />
        <div>
          <p class="font-medium">{{ thought.user.username }}</p>
          <p class="text-sm text-stone-700">
            {{ formatDate(thought.created_at) }}
          </p>
        </div>
      </div>
    </template>
    <div>
      <p class="text-stone-700 font-medium">{{ thought.content }}</p>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type { Thought } from "~/types";

const props = defineProps<{
  thought: Thought;
}>();

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
};
</script>
