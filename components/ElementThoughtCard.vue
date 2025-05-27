<template>
  <UCard :ui="{ body: 'gap-4' }">
    <div class="flex items-center gap-2">
      <NuxtLink
        :to="`/profile/${thoughtUser.auth_uid}`"
        class="flex items-center flex-1 gap-2"
      >
        <UAvatar :src="profilePictureUrl" :alt="thoughtUser.full_name" />

        <p class="text-sm font-medium 2xl:text-base">
          {{ thoughtUser.full_name }}
        </p>
      </NuxtLink>
      <p class="text-sm text-stone-700 dark:text-stone-400">
        {{ formatDate(thought.created_at) }}
      </p>
    </div>

    <!-- Thought Content -->
    <div>
      <!-- Text Thought -->
      <div v-if="thought.content">
        <p class="text-md dark:text-stone-300 text-stone-700 2xl:text-base">
          {{ thought.content }}
        </p>
      </div>

      <!-- Voice Thought -->
      <div v-else-if="thought.audio_url" class="flex justify-center mb-3">
        <audio controls class="w-full">
          <source :src="thought.audio_url" />
          Your browser does not support the audio element.
        </audio>
      </div>

      <!-- Film Elements -->
      <div class="flex flex-wrap gap-1 mt-3">
        <span
          v-for="element in thought.film_elements"
          :key="element"
          class="px-2 py-1 text-xs rounded-full"
          :class="[getElementBgClass(element), getElementFgClass(element)]"
        >
          {{ getElementLabel(element) }}
        </span>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <NuxtLink :to="`/scenes/${thought.scene.date_featured}`">
        <div class="flex items-center gap-2">
          <UIcon
            name="i-ph-film-slate"
            class="text-sm dark:text-stone-400 text-stone-500"
          />
          <div class="flex flex-col">
            <p class="text-sm font-medium">{{ thought.scene.title }}</p>
            <p class="text-xs text-stone-500 dark:text-stone-400">
              {{ thought.scene.movie_title }}
            </p>
          </div>
        </div>
      </NuxtLink>
      <ThoughtFavouriteButton :thought="thought" />
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type { Scene, Thought } from "~/types";

const props = defineProps<{ thought: Thought }>();
const { profilePictureUrl } = useUserDetails(props.thought.user?.auth_uid);
const thoughtUser = computed(() => props.thought.user);

// Get element label
const getElementLabel = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.label : elementValue;
};

// Get element background class
const getElementBgClass = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.bgClass : "bg-gray-100";
};

// Get element foreground (text) class
const getElementFgClass = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.fgClass : "text-gray-800";
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
</script>
