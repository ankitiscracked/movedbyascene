<template>
  <!-- Scene Image -->
  <CustomImage
    v-if="scene"
    :image-url="`${SCENE_IMAGE_BUCKET_BASE_URL}/${scene.scene_public_id}.jpg`"
    :scene="scene"
  />

  <!-- Error State -->
  <div
    v-else
    class="flex flex-col items-center justify-center dark:bg-stone-900 aspect-video rounded-xl bg-white/10 backdrop-blur-sm"
  >
    <UIcon
      name="i-ph-image-broken"
      class="mb-4 text-4xl text-stone-600 lg:text-6xl dark:text-stone-300"
    />
    <h1
      class="mb-2 text-xl font-bold text-stone-800 lg:text-2xl dark:text-stone-100"
    >
      Scene Image Not Available
    </h1>
    <p
      class="max-w-md text-sm text-center text-stone-600 lg:text-base dark:text-stone-300"
    >
      Unable to load the scene image at this time.
    </p>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";

defineProps<{
  scene: Scene | null | undefined;
}>();
</script>
