<template>
  <div class="flex flex-col w-[80%] mx-auto">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center h-64">
      <UIcon name="i-heroicons-arrow-path" class="text-4xl animate-spin" />
    </div>

    <template v-else>
      <main class="flex flex-col mt-8">
        <div class="flex gap-16">
          <div class="flex-1 flex flex-col items-center">
            <!-- Scene Display -->
            <div class="relative aspect-video mb-8 flex content-center mx-auto">
              <img
                :src="currentScene?.image_url"
                :alt="currentScene?.title"
                class="block object-cover rounded-xl"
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
            <div class="flex gap-4 mb-8">
              <UButton
                icon="i-ph-pencil"
                @click="openTextInput"
                class="bg-white border-[1.5px] border-stone-300 text-stone-700 hover:bg-stone-100 rounded-full px-4"
              >
                Write your thoughts
              </UButton>
              <UButton
                icon="i-ph-microphone"
                @click="openVoiceInput"
                class="bg-white border-[1.5px] border-stone-300 text-stone-700 hover:bg-stone-100 rounded-full px-4"
              >
                Record your thoughts
              </UButton>
            </div>
          </div>

          <aside class="w-64 rounded-sm bg-white overflow-auto">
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
                <UIcon name="i-ph-film-slate" class="text-xl text-stone-600" />
                {{ formatDate(scene.date_featured) }}
              </UButton>
            </nav>
          </aside>
        </div>

        <!-- Thoughts Grid -->
        <div class="grid grid-cols-4 gap-6 mb-16 mt-8">
          <template v-for="thought in thoughts" :key="thought.thought_id">
            <!-- Text Thought -->
            <TextThoughtCard v-if="thought.content" :thought="thought" />

            <!-- Voice Thought -->
            <VoiceThoughtCard
              v-else-if="thought.audio_url"
              :thought="thought"
            />
          </template>
        </div>
      </main>
      <!-- Input Drawers -->
      <TextThoughtInput
        v-model="showTextInput"
        :currentSceneId="currentScene?.scene_id!"
      />
      <VoiceThoughtInput
        v-model="showVoiceInput"
        :currentSceneId="currentScene?.scene_id!"
      />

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
</script>
