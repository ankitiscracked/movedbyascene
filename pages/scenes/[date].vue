<template>
  <div class="flex flex-col w-[80%] mx-auto">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center h-64">
      <UIcon name="i-heroicons-arrow-path" class="text-4xl animate-spin" />
    </div>

    <template v-else>
      <!-- Empty State -->
      <template v-if="!currentScene">
        <main class="flex flex-col mt-4">
          <div class="flex gap-16">
            <div class="flex-1">
              <!-- Empty Scene Display -->
              <div class="relative aspect-video w-full max-w-4xl mb-8 mx-auto">
                <img
                  src="/placeholder-scene.jpg"
                  alt="No scene available"
                  class="w-full h-full object-cover rounded-xl opacity-50"
                />
                <div
                  class="absolute inset-0 flex flex-col items-center justify-center p-6 rounded-xl bg-white/10 backdrop-blur-sm"
                >
                  <UIcon
                    name="i-ph-film-slash"
                    class="text-6xl text-stone-600 mb-4"
                  />
                  <h1 class="mb-2 text-2xl font-bold text-stone-800">
                    No Scene Available
                  </h1>
                  <p class="text-stone-600 text-center max-w-md">
                    There's no scene for this date yet. Check back soon or
                    explore another date from the sidebar.
                  </p>
                </div>
              </div>
            </div>

            <aside class="w-64 rounded-sm bg-white overflow-auto shrink-0">
              <h2 class="text-normal font-semibold mb-4 text-stone-700">
                Travel back in time
              </h2>
              <nav class="flex flex-col gap-2">
                <UButton
                  v-for="scene in scenes"
                  :key="scene.scene_id"
                  variant="soft"
                  color="neutral"
                  class="w-full justify-start bg-stone-100 hover:bg-stone-200 text-stone-700"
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
              <div class="relative aspect-video w-full max-w-4xl mb-8 mx-auto">
                <img
                  :src="currentScene?.image_url"
                  :alt="currentScene?.title"
                  class="w-full h-full object-cover rounded-xl"
                />
                <div
                  class="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/80 to-transparent rounded-xl"
                >
                  <h1 class="mb-2 text-2xl font-bold text-white">
                    {{ currentScene?.title }}
                  </h1>
                  <p class="text-white/90">{{ currentScene?.movie_title }}</p>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex gap-4 mb-8 justify-center">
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

            <aside class="w-64 rounded-sm bg-white overflow-auto shrink-0">
              <h2 class="text-normal font-semibold mb-4 text-stone-700">
                Travel back in time
              </h2>
              <nav class="flex flex-col gap-2">
                <UButton
                  v-for="scene in scenes"
                  :key="scene.scene_id"
                  variant="soft"
                  color="neutral"
                  class="w-full justify-start bg-stone-100 hover:bg-stone-200 text-stone-700"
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
          <div class="grid 2xl:grid-cols-4 xl:grid-cols-3 gap-6 mb-16 mt-8">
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
    </template>
  </div>
</template>

<script setup lang="ts">
import TextThoughtCard from "~/components/TextThoughtCard.vue";
import VoiceThoughtCard from "~/components/VoiceThoughtCard.vue";

const route = useRoute();
const toast = useToast();
const { user } = useAuth();
const {
  scenes,
  currentScene,
  thoughts,
  loading,
  fetchSceneByDate,
  fetchScenes,
} = useScenes();

// UI State
const showTextInput = ref(false);
const showVoiceInput = ref(false);
const showAuthModal = ref(false);

// Initialize
onMounted(async () => {
  await fetchScenes();
  await fetchSceneByDate(route.params.date as string);
});

// Watch for route changes
watch(
  () => route.params.date,
  async (newDate) => {
    if (newDate) {
      await fetchSceneByDate(newDate as string);
    }
  }
);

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
