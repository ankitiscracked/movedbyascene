<template>
  <aside
    class="hidden rounded-sm lg:block lg:w-64 lg:overflow-auto lg:shrink-0"
  >
    <h2
      class="mb-4 font-semibold text-normal text-stone-700 dark:text-stone-300"
    >
      Travel back in time
    </h2>

    <!-- Loading Skeletons -->
    <nav v-if="scenesLoading" class="flex flex-col gap-2">
      <div
        v-for="i in 12"
        :key="`skeleton-${i}`"
        class="w-full h-8 rounded-full dark:bg-stone-800 bg-stone-100 animate-pulse"
      ></div>
    </nav>

    <!-- Actual Scenes -->
    <nav v-else-if="scenes" class="flex flex-col gap-2">
      <UButton
        v-for="scene in scenes"
        :key="scene.scene_id"
        variant="soft"
        color="neutral"
        class="justify-start w-full bg-stone-100 hover:bg-stone-200 text-stone-700 dark:text-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700"
        :to="'/scenes/' + scene.date_featured"
      >
        <UIcon
          name="i-ph-film-slate"
          class="text-xl text-stone-600 dark:text-stone-300"
        />
        {{ formatDate(scene.date_featured) }}
      </UButton>
    </nav>
  </aside>
</template>

<script setup lang="ts">
const { scenes, scenesLoading } = useScenes();

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};
</script>
