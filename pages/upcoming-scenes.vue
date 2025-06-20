<template>
  <div class="px-6 lg:px-8 max-sm:mb-8 lg:w-[90%] mx-auto">
    <!-- Header with title and suggest button -->
    <div
      class="flex flex-col lg:flex-row items-center justify-between mb-8 max-sm:gap-4"
    >
      <div>
        <p class="text-2xl font-normal text-stone-800 dark:text-stone-400">
          Vote for scenes you'd like to see featured next
        </p>
      </div>
      <UButton
        @click="showSuggestSceneDrawer = true"
        icon="i-heroicons-plus"
        variant="outline"
        size="md"
      >
        Suggest Scene
      </UButton>
    </div>

    <!-- Loading state -->
    <div
      v-if="upcomingScenesLoading"
      class="lg:w-[70%] mx-auto bg-stone-50 p-4 rounded-xl border-1 border-stone-200"
    >
      <!-- Skeleton Scene Image -->
      <div class="h-[300px] bg-stone-200 rounded-xl animate-pulse" />

      <!-- Skeleton Content -->
      <div class="p-4">
        <!-- Skeleton Voting buttons -->
        <div class="flex gap-2 justify-center mb-4">
          <div class="h-9 w-24 bg-stone-200 rounded animate-pulse" />
          <div class="h-9 w-24 bg-stone-200 rounded animate-pulse" />
        </div>

        <!-- Skeleton Title -->
        <div class="h-6 w-3/4 bg-stone-200 rounded animate-pulse mb-2" />

        <!-- Skeleton Movie Title -->
        <div class="h-5 w-1/2 bg-stone-200 rounded animate-pulse mb-2" />

        <!-- Skeleton Synopsis -->
        <div class="space-y-2 mb-4">
          <div class="h-4 w-full bg-stone-200 rounded animate-pulse" />
          <div class="h-4 w-5/6 bg-stone-200 rounded animate-pulse" />
          <div class="h-4 w-4/6 bg-stone-200 rounded animate-pulse" />
        </div>

        <!-- Skeleton Vote counts -->
        <div class="flex items-center justify-between mb-4">
          <div class="flex gap-4">
            <div class="h-5 w-16 bg-stone-200 rounded animate-pulse" />
            <div class="h-5 w-16 bg-stone-200 rounded animate-pulse" />
          </div>
          <div class="h-5 w-24 bg-stone-200 rounded animate-pulse" />
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!upcomingScenes?.length" class="py-12 text-center">
      <UIcon name="i-heroicons-film" class="mb-4 text-6xl text-stone-400" />
      <h3 class="mb-2 text-xl font-semibold text-stone-600 dark:text-stone-400">
        No upcoming scenes yet
      </h3>
      <p class="mb-6 text-stone-500">
        Be the first to suggest a scene for the community to vote on!
      </p>
      <UButton @click="showSuggestSceneDrawer = true" variant="soft">
        Suggest the First Scene
      </UButton>
    </div>

    <!-- Carousel -->
    <UCarousel
      v-else
      v-slot="{ item }"
      :items="upcomingScenes"
      class="hidden lg:block w-[80%] mx-auto bg-stone-50 p-4 rounded-xl border-1 border-stone-200"
      arrows
      prev-icon="i-ph-caret-left-bold"
      next-icon="i-ph-caret-right-bold"
    >
      <!-- Scene Image -->
      <div class="h-full dark:bg-stone-700">
        <Transition name="carousel" mode="out-in" :key="item">
          <img
            v-if="item.scene_public_id"
            :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${item.scene_public_id}.jpg`"
            :alt="item.title"
            class="rounded-xl"
          />
          <div v-else class="flex items-center justify-center h-full">
            <UIcon name="i-heroicons-film" class="text-4xl text-stone-400" />
          </div>
        </Transition>
      </div>

      <!-- Scene Content -->
      <div class="mt-4">
        <!-- Voting buttons -->
        <div class="flex gap-2 justify-center">
          <UButton
            @click="handleVote(item, 'upvote')"
            :disabled="isVoting || isRemovingVote"
            :variant="item.user_vote === 'upvote' ? 'solid' : 'outline'"
            size="md"
            class="w-max flex items-center justify-center cursor-pointer border-stone-300"
          >
            <UIcon name="i-ph-thumbs-up" />
            Upvote
          </UButton>
          <UButton
            @click="handleVote(item, 'downvote')"
            :disabled="isVoting || isRemovingVote"
            :variant="item.user_vote === 'downvote' ? 'solid' : 'outline'"
            size="md"
            class="w-max flex items-center justify-center cursor-pointer border-stone-300"
          >
            <UIcon name="i-ph-thumbs-down" />
            Downvote
          </UButton>
        </div>
        <h3 class="text-lg font-bold text-stone-900 dark:text-stone-100">
          {{ item.title }}
        </h3>
        <p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
          from <span class="font-medium">{{ item.movie_title }}</span>
        </p>
        <p class="mt-4 text-md text-stone-600 dark:text-stone-300 line-clamp-3">
          {{ item.scene_synopsis }}
        </p>

        <!-- Vote counts -->
        <div class="mt-4 flex items-center justify-between">
          <div class="flex gap-4 text-md text-stone-600 dark:text-stone-400">
            <span class="flex items-center gap-1">
              <UIcon name="i-ph-thumbs-up" />
              {{ item.upvote_count }}
            </span>
            <span class="flex items-center gap-1">
              <UIcon name="i-ph-thumbs-down" />
              {{ item.downvote_count }}
            </span>
          </div>
          <span class="text-md text-stone-500">
            {{ (item.upvote_count || 0) + (item.downvote_count || 0) }} total
            votes
          </span>
        </div>
      </div>
    </UCarousel>

    <UpcomingSceneCard
      v-if="upcomingScenes"
      :upcomingScenes="upcomingScenes"
      :isVoting="isVoting"
      :isRemovingVote="isRemovingVote"
      @vote="handleVote"
    />

    <!-- Suggest Scene Drawer -->
    <SuggestSceneModal v-model:open="showSuggestSceneDrawer" />
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";
import { UPCOMING_SCENES_BUCKET_BASE_URL } from "~/utils/constants";

// Auth and composables
const { user, showAuthModal } = useAuth();
const {
  upcomingScenes,
  upcomingScenesLoading,
  voteForScene,
  removeVoteFromScene,
  isVoting,
  isRemovingVote,
} = useUpcomingScenes();

// Drawer state
const showSuggestSceneDrawer = ref(false);

// Form state
const suggestForm = reactive({
  filmName: "",
  sceneDescription: "",
});

// Form validation
const isFormValid = computed(() => {
  return (
    suggestForm.filmName.trim().length > 0 &&
    suggestForm.sceneDescription.trim().length >= 10
  );
});

// Vote handler
const handleVote = async (item: Scene, voteType: "upvote" | "downvote") => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  if (item.user_vote && item.user_vote === voteType) {
    removeVoteFromScene(item.scene_id);
  } else {
    voteForScene({ sceneId: item.scene_id, voteType });
  }
};

// Suggest form handler

// Page meta
useSeoMeta({
  title: "Upcoming Scenes - Vote for Future Features",
  description:
    "Vote for movie scenes you'd like to see featured next and suggest your own favorites.",
});
</script>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.carousel-enter-from,
.carousel-leave-to {
  transform: scale(0.9);
  opacity: 0;
}

.carousel-enter-active,
.carousel-leave-active {
  transition: all 0.3s ease;
}

.carousel-enter-to,
.carousel-leave-from {
  transform: scale(1);
  opacity: 1;
}
</style>
