<template>
  <div class="flex flex-col w-[80%] mx-auto">
    <!-- Loading State -->
    <div v-if="isPending" class="flex items-center justify-center h-64">
      <UIcon name="i-heroicons-arrow-path" class="text-4xl animate-spin" />
    </div>

    <template v-else>
      <!-- Empty State -->
      <template v-if="!currentScene">
        <main class="flex flex-col mt-4">
          <div class="flex gap-16">
            <div class="flex-1">
              <!-- Empty Scene Display -->
              <div class="relative w-full max-w-4xl mx-auto mb-8 aspect-video">
                <div
                  class="absolute inset-0 flex flex-col items-center justify-center p-6 rounded-xl bg-white/10 backdrop-blur-sm"
                >
                  <UIcon
                    name="i-ph-film-slash"
                    class="mb-4 text-6xl text-stone-600"
                  />
                  <h1 class="mb-2 text-2xl font-bold text-stone-800">
                    No Scene Available
                  </h1>
                  <p class="max-w-md text-center text-stone-600">
                    There's no scene for this date yet. Check back soon or
                    explore another date from the sidebar.
                  </p>
                </div>
              </div>
            </div>

            <aside class="w-64 overflow-auto bg-white rounded-sm shrink-0">
              <h2 class="mb-4 font-semibold text-normal text-stone-700">
                Travel back in time
              </h2>
              <nav class="flex flex-col gap-2">
                <UButton
                  v-for="scene in scenes"
                  :key="scene.scene_id"
                  variant="soft"
                  color="neutral"
                  class="justify-start w-full bg-stone-100 hover:bg-stone-200 text-stone-700"
                  :to="'/scenes/' + scene.date_featured"
                >
                  <UIcon
                    name="i-ph-film-slate"
                    class="text-xl text-stone-600"
                  />
                  {{ formatDate(scene.date_featured) }}
                </UButton>
              </nav>
            </aside>
          </div>
        </main>
      </template>

      <!-- Scene Display when available -->
      <template v-else>
        <main class="flex flex-col mt-8">
          <div class="flex gap-16">
            <div class="flex-1">
              <!-- Scene Display -->
              <div class="relative w-full max-w-4xl mx-auto mb-8 aspect-video">
                <img
                  :src="currentScene?.image_url"
                  :alt="currentScene?.title"
                  class="object-cover w-full h-full rounded-xl"
                />
                <div
                  class="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/80 to-transparent rounded-xl"
                >
                  <h1 class="mb-2 text-2xl font-bold text-white">
                    {{ currentScene?.title }}
                  </h1>
                  <p class="text-white/90">{{ currentScene?.movie_title }}</p>
                </div>
                <UButton
                  icon="i-ph-corners-out-bold"
                  variant="soft"
                  size="sm"
                  class="absolute text-white cursor-pointer bottom-2 right-2"
                  @click="showSceneInfoModal = true"
                />
              </div>

              <!-- Action Buttons -->
              <div class="flex justify-center gap-4 mb-8">
                <UButton
                  icon="i-ph-pencil"
                  @click="openTextInput"
                  variant="outline"
                >
                  Write your thoughts
                </UButton>
                <UButton
                  icon="i-ph-microphone"
                  @click="openVoiceInput"
                  variant="outline"
                >
                  Record your thoughts
                </UButton>
              </div>
            </div>

            <aside class="w-64 overflow-auto bg-white rounded-sm shrink-0">
              <h2 class="mb-4 font-semibold text-normal text-stone-700">
                Travel back in time
              </h2>
              <nav class="flex flex-col gap-2">
                <UButton
                  v-for="scene in scenes"
                  :key="scene.scene_id"
                  variant="soft"
                  color="neutral"
                  class="justify-start w-full bg-stone-100 hover:bg-stone-200 text-stone-700"
                  :to="'/scenes/' + scene.date_featured"
                >
                  <UIcon
                    name="i-ph-film-slate"
                    class="text-xl text-stone-600"
                  />
                  {{ formatDate(scene.date_featured) }}
                </UButton>
              </nav>
            </aside>
          </div>

          <!-- Thoughts Grid -->
          <div class="grid gap-6 mt-8 mb-16 2xl:grid-cols-4 xl:grid-cols-3">
            <template v-for="thought in thoughts" :key="thought.thought_id">
              <!-- Text Thought -->
              <TextThoughtCard
                v-if="thought.content"
                :thought="thought"
                @favorite="handleFavoriteToggle"
              />

              <!-- Voice Thought -->
              <VoiceThoughtCard
                v-else-if="thought.audio_url"
                :thought="thought"
                @favorite="handleFavoriteToggle"
              />
            </template>
          </div>
        </main>
      </template>
      <!-- Input Drawers (only shown when a scene exists) -->
      <template v-if="currentScene">
        <TextThoughtInput
          v-model="showTextInput"
          :currentSceneId="currentScene.scene_id"
        />
        <VoiceThoughtInput
          v-model="showVoiceInput"
          :currentSceneId="currentScene.scene_id"
        />
      </template>

      <!-- Auth Modal -->
      <UDrawer v-model:open="showAuthModal" :ui="{ width: 'max-w-md' }">
        <template #content>
          <AuthForm
            :initial-mode="'login'"
            @close="showAuthModal = false"
            @success="onAuthSuccess"
          />
        </template>
      </UDrawer>

      <!-- Scene Info Modal -->
      <UModal v-model:open="showSceneInfoModal" close-icon="i-ph-x">
        <template #content>
          <div class="p-6 space-y-6 text-stone-700">
            <div v-if="currentScene?.scene_synopsis">
              <div class="flex items-center justify-between">
                <h4 class="mb-2 font-medium text-md">What is this scene?</h4>
                <UButton
                  variant="ghost"
                  icon="i-ph-x"
                  @click="showSceneInfoModal = false"
                  class="cursor-pointer"
                />
              </div>
              <p>{{ currentScene.scene_synopsis }}</p>
            </div>

            <div v-if="currentScene?.scene_explanation">
              <h4 class="mb-2 font-medium text-md">And why it's great?</h4>
              <p>{{ currentScene.scene_explanation }}</p>
            </div>

            <div
              v-if="
                !currentScene?.scene_synopsis &&
                !currentScene?.scene_explanation
              "
              class="py-8 text-center"
            >
              <UIcon name="i-ph-info" class="mb-2 text-4xl text-gray-400" />
              <p class="text-gray-500">
                No additional information available for this scene.
              </p>
            </div>
          </div>
        </template>
      </UModal>
    </template>
  </div>
</template>

<script setup lang="ts">
import TextThoughtCard from "~/components/TextThoughtCard.vue";
import VoiceThoughtCard from "~/components/VoiceThoughtCard.vue";
import { useQuery } from "@tanstack/vue-query";

const route = useRoute();
const toast = useToast();
const { user } = useAuth();
const { scenes, fetchSceneByDate } = useScenes();

// UI State
const showTextInput = ref(false);
const showVoiceInput = ref(false);
const showAuthModal = ref(false);
const showSceneInfoModal = ref(false);

const { data, isPending } = useQuery({
  queryKey: ["thoughts", route.params.date],
  queryFn: async () => await fetchSceneByDate(route.params.date as string),
  enabled: !!route.params.date,
  staleTime: 1000 * 30, // 1 minute
  retry: false,
});

const currentScene = computed(() => {
  return data.value?.currentScene;
});

const thoughts = computed(() => {
  return data.value?.thoughts;
});

const openTextInput = () => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }
  showTextInput.value = true;
};

const openVoiceInput = () => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }
  showVoiceInput.value = true;
};

const onAuthSuccess = () => {
  showAuthModal.value = false;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};

const { toggleFavoriteThought } = useThoughts();
const handleFavoriteToggle = async (thoughtId: string) => {
  // User needs to be logged in to favorite, show auth modal if not
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  try {
    await toggleFavoriteThought(thoughtId);
    // No need to refresh data, the toggleFavoriteThought function already updates local state
  } catch (error) {
    console.error("Error toggling favorite:", error);
    toast.add({
      title: "Error",
      description: "Failed to update favorite status",
      color: "red",
    });
  }
};
</script>
