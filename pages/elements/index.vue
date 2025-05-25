<template>
  <div class="flex flex-col w-[90%] lg:w-[80%] mx-auto">
    <main class="flex flex-col mt-6 lg:mt-8">
      <!-- Element Tabs -->
      <div class="mb-6 lg:mb-8">
        <!-- Desktop: Traditional tabs -->
        <div class="hidden md:block">
          <UTabs v-model="selectedElement" :items="filmElementTabs" />
        </div>

        <!-- Mobile: Pills layout -->
        <div class="flex flex-wrap gap-2.5 md:hidden">
          <button
            v-for="element in filmElementTabs"
            :key="element.value"
            @click="selectedElement = element.value"
            :class="[
              'px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors',
              selectedElement === element.value
                ? [
                    getElementBgClass(element.value),
                    getElementFgClass(element.value),
                  ]
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200',
            ]"
          >
            {{ element.label }}
          </button>
        </div>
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
        <p class="mb-2 text-stone-600">No thoughts found for this element.</p>
        <UButton to="/" variant="ghost">Back to Home</UButton>
      </div>

      <!-- Thoughts Grid -->
      <div v-else class="grid gap-6 mb-16 2xl:grid-cols-4 xl:grid-cols-3">
        <UCard v-for="thought in thoughts" :key="thought.id" class="h-full">
          <div class="flex items-center gap-2">
            <NuxtLink
              :to="`/profile/${thought.user.auth_uid}`"
              class="flex items-center flex-1 gap-2"
            >
              <UAvatar
                :src="thought.user.avatar_url"
                :alt="thought.user.full_name"
              />

              <p class="text-sm font-medium 2xl:text-base">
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
              <p class="text-sm font-medium text-stone-700 2xl:text-base">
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
                :class="[
                  getElementBgClass(element),
                  getElementFgClass(element),
                ]"
              >
                {{ getElementLabel(element) }}
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between mt-6">
            <NuxtLink :to="`/scenes/${thought.scene.date_featured}`">
              <div class="flex items-center gap-2">
                <UIcon name="i-ph-film-slate" class="text-sm text-stone-500" />
                <div class="flex flex-col">
                  <p class="text-sm font-medium">{{ thought.scene.title }}</p>
                  <p class="text-xs text-stone-500">
                    {{ thought.scene.movie_title }}
                  </p>
                </div>
              </div>
            </NuxtLink>
            <ThoughtFavouriteButton :thought="thought" />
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
