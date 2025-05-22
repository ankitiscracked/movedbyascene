<template>
  <div class="flex flex-col w-[80%] mx-auto">
    <main class="flex flex-col mt-8">
      <!-- Element Tabs -->
      <div class="mb-8">
        <UTabs v-model="selectedElement" :items="filmElementTabs" />
      </div>

      <!-- Loading State -->
      <div v-if="isPending" class="flex items-center justify-center h-64">
        <UIcon name="i-heroicons-arrow-path" class="text-4xl animate-spin" />
      </div>

      <!-- No Thoughts State -->
      <div
        v-else-if="!thoughts"
        class="flex flex-col items-center justify-center h-64"
      >
        <p class="text-stone-600 mb-2">No thoughts found for this element.</p>
        <UButton to="/" variant="ghost">Back to Home</UButton>
      </div>

      <!-- Thoughts Grid -->
      <div v-else class="grid 2xl:grid-cols-4 xl:grid-cols-3 gap-6 mb-16">
        <UCard v-for="thought in thoughts" :key="thought.id" class="h-full">
          <div class="flex items-center gap-2">
            <NuxtLink
              :to="`/profile/${thought.user.auth_uid}`"
              class="flex flex-1 items-center gap-2"
            >
              <UAvatar
                :src="thought.user.avatar_url"
                :alt="thought.user.full_name"
              />

              <p class="font-medium text-sm 2xl:text-base">
                {{ thought.user.full_name }}
              </p>
            </NuxtLink>
            <p class="text-sm text-stone-700">
              {{ formatDate(thought.created_at) }}
            </p>
          </div>

          <!-- Thought Content -->
          <div class="mt-4">
            <!-- Text Thought -->
            <div v-if="thought.content">
              <p class="text-stone-700 font-medium text-sm 2xl:text-base">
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
            <div class="mt-3 flex flex-wrap gap-1">
              <span
                v-for="element in thought.film_elements"
                :key="element"
                class="px-2 py-1 text-xs rounded-full"
                :class="[
                  getElementBgClass(element),
                  getElementFgClass(element),
                ]"
              >
                {{ getElementLabel(element) }}
              </span>
            </div>
          </div>

          <div class="flex justify-between items-center mt-6">
            <NuxtLink :to="`/scenes/${thought.scene.date_featured}`">
              <div class="flex items-center gap-2">
                <UIcon name="i-ph-film-slate" class="text-stone-500 text-sm" />
                <div class="flex flex-col">
                  <p class="text-sm font-medium">{{ thought.scene.title }}</p>
                  <p class="text-xs text-stone-500">
                    {{ thought.scene.movie_title }}
                  </p>
                </div>
              </div>
            </NuxtLink>
            <button
              v-if="user && !isCurrentUser(thought)"
              @click="onFavoriteClick"
              class="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 focus:outline-none transition-colors"
              :class="{
                'text-red-500 dark:text-red-400': thought.is_favorited,
              }"
              :title="
                thought.is_favorited
                  ? 'Remove from favorites'
                  : 'Add to favorites'
              "
            >
              <UIcon
                :name="thought.is_favorited ? 'uil:heart-fill' : 'uil:heart'"
                class="w-5 h-5"
              />
            </button>
          </div>
        </UCard>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { FILM_ELEMENTS } from "~/utils/constants";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import type { Thought } from "~/types";

const { getThoughtsByFilmElement } = useThoughts();
const { scenes } = useScenes();
const { user } = useAuth();

// Tabs for film elements
const filmElementTabs = computed(() => {
  return FILM_ELEMENTS.map((element) => {
    return {
      label: element.label,
      slot: element.value,
      value: element.value,
    };
  });
});

const selectedElement = ref(FILM_ELEMENTS[0].value);

const { data: thoughts, isPending } = useQuery({
  queryKey: ["thoughts", selectedElement],
  queryFn: async () => await getThoughtsByFilmElement(selectedElement.value),
  staleTime: 1000 * 30, // 30 seconds
});

const isCurrentUser = (thought: Thought) => {
  return user.value?.id === thought.user_uid;
};

// Format date
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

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

// Get scene date from scene_id for routing
const getSceneDate = (sceneId: string) => {
  const scene = scenes.value?.find((s) => s.scene_id.toString() === sceneId);
  return scene ? scene.date_featured : "";
};

// Add to head
useHead({
  title: "Film Elements - MovedByAScene",
  meta: [
    {
      name: "description",
      content:
        "Browse thoughts by film elements like cinematography, script, color, and more",
    },
  ],
});
</script>
