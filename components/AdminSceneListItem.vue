<template>
  <div
    @click="$emit('scene-select', scene)"
    class="px-2 py-4 rounded-lg transition-colors cursor-pointer hover:bg-gray-50"
    :class="{ 'bg-primary-100': isSelected }"
  >
    <div class="flex items-start space-x-3">
      <img
        :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${scene.scene_public_id}.jpg`"
        :alt="scene.title"
        class="object-cover w-32 rounded aspect-auto"
        @error="handleImageError"
      />
      <div class="flex-1 min-w-0">
        <h3 class="font-medium truncate">
          {{ scene.title }}
        </h3>
        <p class="text-gray-500 truncate">
          {{ scene.movie_title }}
        </p>
        <p class="text-sm text-gray-400">
          {{ formatDate(scene.date_featured) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";

const IMAGE_BASE_URL = "https://pub-2d9a9b56e4d943a8989da4be2fd71a85.r2.dev";

interface Props {
  scene: Scene;
  selectedScene?: Scene | null;
}

const props = defineProps<Props>();

defineEmits<{
  "scene-select": [scene: Scene];
}>();

const isSelected = computed(
  () => props.selectedScene?.scene_id === props.scene.scene_id
);

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = "/placeholder-scene.jpg";
};
</script>
