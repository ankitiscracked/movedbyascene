<template>
  <div
    class="flex flex-col w-1/3 h-full bg-white border border-gray-200 rounded-lg"
  >
    <div class="p-4 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-medium text-gray-900">Upcoming Scenes</h2>
      </div>
      <p class="mt-1 text-sm text-gray-500">
        {{ scenes?.length || 0 }} scenes in voting pool
      </p>
    </div>

    <div class="flex-1 overflow-y-auto">
      <div v-if="scenesLoading" class="p-4">
        <div class="space-y-4">
          <div v-for="i in 3" :key="i" class="animate-pulse">
            <div class="flex items-start space-x-3">
              <div class="w-32 h-20 bg-gray-200 rounded"></div>
              <div class="flex-1 space-y-2">
                <div class="h-4 bg-gray-200 rounded w-3/4"></div>
                <div class="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        v-else-if="!scenes || scenes.length === 0"
        class="p-4 text-center text-gray-500"
      >
        <UIcon name="i-ph-video-camera-slash" class="mb-2 text-3xl" />
        <p>No upcoming scenes</p>
        <p class="text-xs">Click "Add Scene" to create one</p>
      </div>

      <div v-else class="p-4 space-y-2 divide-y divide-stone-200">
        <div
          v-for="scene in sortedScenes"
          :key="scene.scene_id"
          class="transition-all duration-200 cursor-pointer rounded-lg"
          :class="[
            selectedScene?.scene_id === scene.scene_id ? 'bg-stone-100' : '',
          ]"
          @click="$emit('sceneSelect', scene)"
        >
          <div class="p-3">
            <div class="flex items-center space-x-3">
              <img
                :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${scene.scene_public_id}.jpg`"
                :alt="scene.title"
                class="object-cover w-32 rounded aspect-auto"
                @error="handleImageError"
              />
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <h3 class="font-medium text-stone-900 line-clamp-1">
                      {{ scene.title }}
                    </h3>
                    <p class="mt-1 text-sm text-stone-500 line-clamp-1">
                      {{ scene.movie_title }}
                    </p>
                  </div>
                  <div class="flex items-center ml-3 space-x-2">
                    <div class="text-right">
                      <div class="flex items-center space-x-1">
                        <UIcon name="i-ph-arrow-up" class="text-success" />
                        <span class="font-medium text-success">{{
                          scene.upvote_count || 0
                        }}</span>
                      </div>
                      <div class="flex items-center space-x-1">
                        <UIcon name="i-ph-arrow-down" class="text-error" />
                        <span class="font-medium text-error">{{
                          scene.downvote_count || 0
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between mt-2">
                  <div class="flex items-center space-x-1">
                    <span
                      class="text-sm font-medium"
                      :class="
                        (scene.vote_count ?? 0) >= 0
                          ? 'text-success'
                          : 'text-error'
                      "
                    >
                      {{ (scene.vote_count ?? 0) >= 0 ? "+" : ""
                      }}{{ scene.vote_count ?? 0 }}
                    </span>
                    <span class="text-sm text-gray-400">score</span>
                  </div>
                  <div class="text-sm text-gray-400">
                    {{ formatDate(scene.created_at) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";
import dayjs from "dayjs";

interface Props {
  scenes: Scene[] | undefined;
  scenesLoading: boolean;
  selectedScene: Scene | null;
}

const props = defineProps<Props>();

defineEmits<{
  sceneSelect: [scene: Scene];
  addScene: [];
}>();

const sortedScenes = computed(() => {
  if (!props.scenes) return [];

  // Sort by vote count (highest first), then by creation date (newest first)
  return [...props.scenes].sort((a, b) => {
    const aVotes = a.vote_count || 0;
    const bVotes = b.vote_count || 0;

    if (aVotes !== bVotes) {
      return bVotes - aVotes; // Higher vote count first
    }

    // If vote counts are equal, sort by creation date (newest first)
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
});

const getSceneImageUrl = (scene: Scene) => {
  if (scene.scene_public_id) {
    return `${IMAGE_BASE_URL}/${scene.scene_public_id}`;
  }
  return "/placeholder-scene.jpg";
};

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = "/placeholder-scene.jpg";
};

const formatDate = (dateString: string) => {
  return dayjs(dateString).format("MMM D");
};
</script>
