<template>
  <div
    v-if="isLoading"
    class="flex flex-col items-center justify-center gap-1 aspect-video animate-pulse rounded-xl bg-gray-100/20 backdrop-blur-sm"
  >
    <UIcon name="i-ph-film-slate" class="text-6xl text-stone-600 lg:text-6xl" />
    <span class="text-sm font-semibold text-stone-600"
      >Lights • Camera • Action</span
    >
  </div>
  <div v-else class="relative rounded-xl">
    <img
      :src="imageRef.src"
      :alt="scene.title"
      class="object-cover w-full h-full rounded-xl"
    />
    <div
      class="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent rounded-xl lg:p-6"
    >
      <h1 class="mb-1 text-lg font-bold text-white lg:mb-2 lg:text-2xl">
        {{ scene.title }}
      </h1>
      <p class="text-sm text-white/90 lg:text-base">
        {{ scene.movie_title }}
      </p>
    </div>
    <UButton
      icon="i-ph-corners-out-bold"
      variant="soft"
      size="sm"
      class="absolute text-white cursor-pointer bottom-2 right-2"
      @click="showSceneInfoModal = true"
    />
  </div>
  <!-- Scene Info Modal -->
  <UModal v-model:open="showSceneInfoModal" close-icon="i-ph-x">
    <template #content>
      <div class="p-6 space-y-6 overflow-y-auto text-stone-700">
        <div v-if="scene?.scene_synopsis">
          <div class="flex items-center justify-between">
            <h4 class="mb-2 font-medium text-md">What is this scene?</h4>
            <UButton
              variant="ghost"
              icon="i-ph-x"
              @click="showSceneInfoModal = false"
              class="cursor-pointer"
            />
          </div>
          <p>{{ scene.scene_synopsis }}</p>
        </div>

        <div v-if="scene?.scene_explanation">
          <h4 class="mb-2 font-medium text-md">And why it's great?</h4>
          <p>{{ scene.scene_explanation }}</p>
        </div>

        <div
          v-if="!scene?.scene_synopsis && !scene?.scene_explanation"
          class="py-8 text-center"
        >
          <UIcon name="i-ph-info" class="mb-2 text-4xl text-stone-400" />
          <p class="text-stone-500">
            No additional information available for this scene.
          </p>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useImage } from "@vueuse/core";
import type { Scene } from "~/types";

const props = defineProps<{ imageUrl: string; scene: Scene }>();
const imageRef = ref({ src: props.imageUrl });
const { isLoading, error } = useImage(imageRef);

const showSceneInfoModal = ref(false);
</script>
