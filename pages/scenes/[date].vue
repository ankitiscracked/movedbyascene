<template>
  <div class="flex flex-col w-full px-4 mx-auto lg:w-[80%] lg:px-0">
    <!-- Mobile Scene Navigation -->
    <SceneDatesNavMobile />

    <!-- Empty State -->
    <template v-if="error">
      <main class="flex flex-col mt-4">
        <div class="flex flex-col gap-8 lg:flex-row lg:gap-16">
          <div class="flex-1">
            <!-- Empty Scene Display -->
            <div class="relative w-full mx-auto mb-8 aspect-video lg:max-w-4xl">
              <div
                class="absolute inset-0 flex flex-col items-center justify-center p-6 rounded-xl bg-white/10 backdrop-blur-sm"
              >
                <UIcon
                  name="i-ph-film-slash"
                  class="mb-4 text-4xl text-stone-600 lg:text-6xl"
                />
                <h1 class="mb-2 text-xl font-bold text-stone-800 lg:text-2xl">
                  No Scene Available
                </h1>
                <p
                  class="max-w-md text-sm text-center text-stone-600 lg:text-base"
                >
                  There's no scene for this date yet. Check back soon or explore
                  another date.
                </p>
              </div>
            </div>
          </div>

          <!-- Desktop Sidebar -->
          <SceneDatesNav :scenes="scenes" />
        </div>
      </main>
    </template>

    <!-- Scene Display when available -->
    <template v-if="!error">
      <main class="flex flex-col mt-4 lg:mt-8">
        <div class="flex flex-col gap-8 lg:flex-row lg:gap-8">
          <div class="flex-1">
            <!-- Scene Display -->
            <SceneImage
              :scene="currentScene"
              :date="route.params.date as string"
            />

            <span class="block w-full mt-4 mb-2 text-sm text-center lg:hidden"
              >Share your thoughts about this scene</span
            >
            <!-- Action Buttons -->
            <div
              v-if="currentScene"
              class="flex justify-center gap-4 mb-2 lg:mt-8 lg:mb-4"
            >
              <UButton
                icon="i-ph-pencil"
                @click="openTextInput"
                variant="outline"
                class="w-full sm:w-auto max-sm:hidden"
              >
                Write your thoughts
              </UButton>
              <UButton
                icon="i-ph-pencil"
                @click="openTextInput"
                variant="outline"
                class="flex items-center justify-center w-full text-center sm:w-auto lg:hidden"
              >
                Write
              </UButton>
              <UButton
                icon="i-ph-microphone"
                @click="openVoiceInput"
                variant="outline"
                class="sm:w-auto max-sm:hidden"
              >
                Record your thoughts
              </UButton>
              <UButton
                icon="i-ph-microphone"
                @click="openVoiceInput"
                variant="outline"
                class="flex items-center justify-center w-full sm:w-auto lg:hidden"
              >
                Record
              </UButton>
            </div>
          </div>

          <!-- Desktop Sidebar -->
          <SceneDatesNav :scenes="scenes" />
        </div>

        <!-- Thoughts Grid -->
        <ThoughtsGrid
          :thoughts="thoughts"
          :isLoading="isPending"
          @favorite="handleFavoriteToggle"
        />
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
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";

const route = useRoute();
const toast = useToast();
const { user } = useAuth();
const { scenes, fetchSceneByDate } = useScenes();

// UI State
const showTextInput = ref(false);
const showVoiceInput = ref(false);
const showAuthModal = ref(false);

// Mobile Scene Navigation State

const { data, isPending, error } = useQuery({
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
