<template>
  <div
    v-if="isLoading"
    class="aspect-video rounded-xl bg-stone-200 animate-pulse"
  />
  <div v-else class="relative rounded-xl">
    <a :href="imageRef.src">
      <img
        :src="imageRef.src"
        :alt="scene.title"
        class="object-cover w-full h-full rounded-xl"
      />
    </a>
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
  </div>
</template>

<script setup lang="ts">
import { useImage } from "@vueuse/core";
import type { Scene } from "~/types";

const props = defineProps<{ imageUrl: string; scene: Scene }>();
const imageRef = ref({ src: props.imageUrl });
const { isLoading, error } = useImage(imageRef);

const showSceneInfoModal = ref(false);
</script>
