<template>
  <div class="px-8 mx-auto h-[calc(100vh-6rem)]">
    <h1 class="text-xl font-bold text-stone-900">Scene Management</h1>

    <div class="flex gap-6 w-full mt-4 h-[calc(100%-3rem)]">
      <!-- Fixed scenes list with internal scrolling -->
      <div class="flex-shrink-0 h-full">
        <div class="h-full overflow-y-auto">
          <AdminScenesList
            :scenes="scenes"
            :scenes-loading="scenesLoading"
            :selected-scene="selectedScene"
            @scene-select="selectScene"
          />
        </div>
      </div>

      <!-- Scrollable editor pane -->
      <div class="flex-1 min-h-0 h-full">
        <div class="h-full overflow-y-auto">
          <AdminSceneEditor
            :selected-scene="selectedScene"
            v-model:edit-form="editForm"
          />
        </div>
      </div>
    </div>

    <!-- Success/Error Notifications -->
    <UNotifications />
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";

const IMAGE_BASE_URL =
  "https://9cadae6cf1a3fa582564337a82bb3861.r2.cloudflarestorage.com/scenes";

definePageMeta({
  middleware: "admin",
});

const { $supabase } = useNuxtApp();
const { scenes, scenesLoading } = useScenes();
const toast = useToast();

const selectedScene = ref<Scene | null>(null);
const editForm = ref<Partial<Scene>>({});

const selectScene = (scene: Scene) => {
  selectedScene.value = scene;
  editForm.value = {
    ...scene,
    emotions: scene.emotions || [],
  };
};
</script>

<style scoped>
/* Ensure both panes scroll smoothly */
.overflow-y-auto {
  scrollbar-width: thin;
  scrollbar-color: #d1d5db transparent;
}

.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background-color: #d1d5db;
  border-radius: 3px;
}
</style>
