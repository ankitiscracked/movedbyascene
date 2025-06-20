<template>
  <div
    v-if="scenesLoading"
    class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
  >
    <div v-for="n in 12" :key="n" class="aspect-video flex flex-col gap-4">
      <div class="h-38 w-full bg-stone-200 animate-pulse rounded-lg" />
      <div class="h-12 w-full bg-stone-200 animate-pulse rounded-lg" />
    </div>
  </div>

  <div
    v-else-if="scenes && scenes.length > 0"
    class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
  >
    <NuxtLink
      v-for="scene in scenes"
      :key="scene.scene_id"
      :to="`/scenes/${scene.scene_public_id}`"
      class="flex flex-col h-full gap-2 overflow-hidden transition-transform duration-200 rounded-lg group hover:scale-105"
    >
      <div class="flex flex-col justify-center h-full">
        <img
          :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${scene.scene_public_id}.jpg`"
          class="rounded-lg"
        />
      </div>

      <div class="p-2 rounded-lg bg-stone-50">
        <h3 class="text-base font-semibold text-stone-600">
          {{ scene.title }}
        </h3>
        <p class="text-sm text-stone-600">
          {{ scene.movie_title }}
        </p>
      </div>
    </NuxtLink>
  </div>

  <div
    v-else
    class="flex flex-col items-center justify-center py-16 text-center"
  >
    <UIcon
      name="i-ph-film-strip"
      class="mb-4 text-6xl text-stone-400 dark:text-stone-500"
    />
    <h2 class="mb-2 text-xl font-semibold text-stone-800 dark:text-stone-200">
      No scenes available
    </h2>
    <p class="text-stone-600 dark:text-stone-400">
      Check back later for new movie scenes.
    </p>
  </div>
</template>

<script setup lang="ts">
const { scenes, scenesLoading } = useScenes();
</script>
