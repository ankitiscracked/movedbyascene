<template>
  <div
    class="flex flex-col p-4 bg-white border-1 border-stone-200 rounded-lg dark:bg-stone-800 dark:border-stone-700"
  >
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">All Scenes</h2>
      <UBadge variant="subtle">{{ scenes?.length || 0 }} scenes</UBadge>
    </div>

    <div class="h-full overflow-y-auto">
      <div v-if="scenesLoading" class="space-y-3">
        <USkeleton v-for="i in 5" :key="i" class="w-full h-16" />
      </div>

      <div v-else-if="!scenes?.length" class="py-8 text-center text-stone-500">
        <UIcon name="i-ph-film-strip" class="w-8 h-8 mx-auto mb-2" />
        <p>No scenes found</p>
      </div>

      <div v-else class="h-full divide-y divide-stone-200 mt-4">
        <AdminSceneListItem
          v-for="scene in scenes"
          :key="scene.scene_id"
          :scene="scene"
          :selected-scene="selectedScene"
          @scene-select="$emit('scene-select', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";

interface Props {
  scenes?: Scene[];
  scenesLoading: boolean;
  selectedScene?: Scene | null;
}

defineProps<Props>();

defineEmits<{
  "scene-select": [scene: Scene];
}>();
</script>
