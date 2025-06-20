<template>
  <div class="flex flex-col lg:mx-auto lg:w-[80%] max-sm:mx-4">
    <!-- Empty State -->
    <template v-if="error">
      <div class="flex flex-col gap-8 lg:mt-8">
        <!-- Empty Scene Display -->
        <div
          class="flex flex-col items-center justify-center dark:bg-stone-900 rounded-xl aspect-video bg-white/10 backdrop-blur-sm"
        >
          <UIcon
            name="i-ph-video-camera-slash-light"
            class="mb-4 text-4xl text-stone-500 lg:text-6xl dark:text-stone-300"
          />
          <h1
            class="mb-2 text-xl font-bold text-stone-700 lg:text-2xl dark:text-stone-100"
          >
            No Scene Available
          </h1>
          <p
            class="max-w-md text-sm text-center text-stone-600 lg:text-base dark:text-stone-300"
          >
            There's no scene for this date yet. Check back soon or explore
            another date.
          </p>
        </div>
      </div>
    </template>

    <!-- Scene Display when available -->
    <template v-if="!error">
      <main class="flex flex-col">
        <!-- Scene Display -->
        <CustomImage
          v-if="currentScene"
          :image-url="`${SCENE_IMAGE_BUCKET_BASE_URL}/${currentScene.scene_public_id}.jpg`"
          :scene="currentScene"
          class="rounded-lg w-full"
        />

        <div
          v-else
          class="flex flex-col items-center justify-center dark:bg-stone-900 rounded-xl aspect-video bg-white/10 backdrop-blur-sm"
        >
          <LoadingStateView />
        </div>

        <div class="flex flex-col gap-8 mt-8">
          <div
            class="flex flex-col gap-2 p-4 rounded-lg bg-stone-100 border border-stone-200 text-stone-800"
          >
            <h3 class="text-xl font-medium">Scene synopsis</h3>
            <p class="text-md font-medium">
              {{
                currentScene?.scene_synopsis ||
                "No synopsis available for this scene."
              }}
            </p>
          </div>
          <div class="flex flex-col gap-2">
            <h3 class="font-semibold text-lg">Reactions from community</h3>
            <div v-if="communityReactions && communityReactions.length > 0">
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="{ reactionName, count } in communityReactions"
                  :key="reactionName"
                  class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-50 border border-stone-200 dark:bg-stone-800 dark:border-stone-600"
                >
                  <span class="text-lg">{{
                    getReactionEmoji(reactionName)
                  }}</span>
                  <span
                    class="text-sm font-medium text-stone-700 dark:text-stone-300"
                    >{{ getReactionLabel(reactionName as string) }}</span
                  >
                  <span
                    class="text-sm font-medium text-stone-500 dark:text-stone-400"
                    >{{ count }}</span
                  >
                </div>
              </div>
            </div>
            <div v-else>
              <UAlert
                variant="soft"
                title="No reactions yet. Be the first to react to this scene!"
                icon="i-ph-coffee"
                class="w-1/2 bg-stone-100 dark:bg-stone-900"
              />
            </div>
          </div>

          <template v-if="user">
            <div
              class="flex flex-col gap-2 p-4 rounded-lg bg-stone-50 dark:bg-stone-900 border-1 border-stone-200"
            >
              <!-- Scene Reactions Component -->
              <SceneReactions
                v-if="currentScene"
                :scene="currentScene"
                @auth-required="showAuthModal = true"
              />
            </div>

            <!-- Enhanced Thoughts Input -->
            <div v-if="currentScene" class="mt-4">
              <div>
                <button
                  class="pl-0 text-lg cursor-pointer"
                  variant="ghost"
                  @click="isSharingThought = !isSharingThought"
                  :class="[
                    isSharingThought
                      ? 'text-stone-700 font-semibold'
                      : 'text-stone-400',
                  ]"
                >
                  Share a thought
                </button>
                <span> / </span>
                <button
                  class="text-lg cursor-pointer"
                  variant="ghost"
                  @click="isSharingThought = false"
                  :class="[
                    !isSharingThought
                      ? 'text-stone-700 font-semibold'
                      : 'text-stone-400',
                  ]"
                >
                  Ask a question
                </button>
              </div>

              <div v-if="isSharingThought" class="mt-4">
                <!-- Prompt Selection -->
                <div
                  class="px-4 py-2 mb-4 rounded-lg bg-stone-50 border-1 border-stone-200"
                >
                  <div class="flex items-start justify-between py-1">
                    <label
                      class="block mb-2 text-stone-800 dark:text-stone-400 font-medium"
                    >
                      Choose a prompt or share a general thought:
                    </label>
                    <UButton
                      @click="selectedPrompt = null"
                      variant="soft"
                      v-if="selectedPrompt"
                      class="cursor-pointer"
                    >
                      Clear
                    </UButton>
                  </div>
                  <div class="flex w-full gap-3 pb-2 flex-wrap">
                    <button
                      v-for="(prompt, index) in thoughtPrompts"
                      :key="prompt.id"
                      @click="selectPrompt(prompt)"
                      :class="[
                        'px-4 py-3 max-w-max rounded-full transition-all duration-200 cursor-pointer text-[15px] font-medium',
                        selectedPrompt?.id === prompt.id
                          ? 'bg-stone-600 text-white'
                          : 'border-stone-300 border-1',
                      ]"
                    >
                      {{ prompt.text }}
                    </button>
                  </div>
                </div>

                <div class="lg:w-1/2">
                  <!-- Input Mode Toggle -->
                  <div class="mb-4">
                    <div class="flex items-center justify-between gap-4">
                      <label class="text-stone-600 dark:text-stone-400"
                        >Sharing in
                        <span class="font-semibold">{{
                          isVoiceMode ? "voice" : "text"
                        }}</span></label
                      >
                      <USwitch
                        v-model="isVoiceMode"
                        unchecked-icon="i-ph-pencil-simple"
                        checked-icon="i-ph-microphone"
                        :default-value="false"
                        class="cursor-pointer"
                      />
                    </div>
                  </div>

                  <!-- Text Input Component -->
                  <TextThoughtInput
                    v-if="!isVoiceMode"
                    v-model="showTextInput"
                    :current-scene-id="currentScene.scene_id"
                    @success="onThoughtSuccess"
                    :prompt="selectedPrompt"
                  />

                  <!-- Voice Input Component -->
                  <VoiceThoughtInput
                    v-else
                    v-model="showVoiceInput"
                    :current-scene-id="currentScene.scene_id"
                    @success="onThoughtSuccess"
                    :prompt="selectedPrompt"
                  />
                </div>
              </div>
            </div>

            <div v-if="!isSharingThought" class="flex flex-col lg:w-1/2 gap-4">
              <UAlert
                variant="soft"
                title="Asking a question will start a Q/A thread under the community section"
                icon="i-ph-info"
                class="p-2 bg-stone-100 dark:bg-stone-900"
              />
              <UTextarea
                v-model="questionText"
                placeholder="Ask a question about this scene..."
                :rows="4"
                size="xl"
                class="w-full font-medium focus-visible:outline-none"
                :ui="{ base: 'focus-visible:outline-none' }"
              />
              <UButton
                @click="submitQuestion"
                variant="solid"
                class="max-w-max"
                :disabled="!questionText.trim()"
              >
                Submit
              </UButton>
            </div>
          </template>

          <template v-else>
            <div
              class="flex flex-col centered gap-2 h-42 p-4 rounded-lg bg-stone-50 dark:bg-stone-900 border-1 border-stone-200"
            >
              <h3 class="text-lg font-medium">
                Login to react, share your thoughts or ask a question about this
                scene
              </h3>
              <UButton
                @click="showAuthModal = true"
                variant="solid"
                class="max-w-max cursor-pointer"
              >
                Login
              </UButton>
            </div>
          </template>

          <USeparator
            size="sm"
            icon="i-ph-users-three"
            type="dotted"
            class="mt-4 text-lg text-stone-400"
            :ui="{ icon: 'text-stone-500 h-8 w-8' }"
          />

          <div class="mt-4">
            <CustomTabs
              :items="communityTabItems"
              v-model="selectedTab"
              class="mb-4"
            />
            <ThoughtsGrid
              :thoughts="thoughts"
              :isLoading="isPending"
              @favorite="handleFavoriteToggle"
              v-if="selectedTab === 'thoughts' && !!thoughts"
            />
            <QAThreads
              v-if="selectedTab === 'qa' && !!qaThreads"
              :qa-threads="qaThreads"
              :is-loading="isLoadingQA"
              @answer-added="onAnswerAdded"
            />
          </div>
        </div>
      </main>
    </template>

    <!-- Auth Modal -->
    <UDrawer v-model:open="showAuthModal">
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
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { thoughtPrompts } from "~/utils/constants";
import { useElementHighlight } from "~/composables/useElementHighlight";

const route = useRoute();
const toast = useToast();
const { user } = useAuth();
const { fetchSceneByPublicId } = useScenes();
const { fetchQAThreads, addQuestion } = useQA();
const queryClient = useQueryClient();

const communityTabItems = [
  {
    label: "Thoughts from community",
    value: "thoughts",
    icon: "i-ph-chat-circle-text",
  },
  {
    label: "Q/A threads",
    value: "qa",
    icon: "i-ph-question",
  },
];
const selectedTab = ref(communityTabItems[0].value);

// UI State
const showTextInput = ref(false);
const showVoiceInput = ref(false);
const showAuthModal = ref(false);
const selectedPrompt = ref<(typeof thoughtPrompts)[0] | null>(null);
const questionText = ref("");
const isVoiceMode = ref(false);
const isSharingThought = ref(true);

const { data, isPending, error } = useQuery({
  queryKey: ["thoughts", () => route.params.scene_public_id],
  queryFn: () => fetchSceneByPublicId(route.params.scene_public_id as string),
  enabled: () => !!route.params.scene_public_id,
  staleTime: 1000 * 60 * 60, // 1 hour
});

const currentScene = computed(() => {
  return data.value?.currentScene;
});

const { communityReactions } = useReactions(() => currentScene.value?.scene_id);

const thoughts = computed(() => {
  return data.value?.thoughts;
});

// Q&A Data
const {
  data: qaData,
  isPending: isLoadingQA,
  refetch: refetchQA,
} = useQuery({
  queryKey: ["qa", () => route.params.date],
  queryFn: () => fetchQAThreads(currentScene.value?.scene_id.toString() || ""),
  enabled: () => !!currentScene.value?.scene_id && selectedTab.value === "qa",
  staleTime: 1000 * 60 * 5, // 5 minutes
});

const qaThreads = computed(() => qaData.value || []);

const onAuthSuccess = () => {
  showAuthModal.value = false;
};

const onThoughtSuccess = () => {
  queryClient.invalidateQueries({
    queryKey: ["thoughts", route.params.date],
  });
  selectedPrompt.value = null;
  showTextInput.value = false;
  showVoiceInput.value = false;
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
      color: "error",
    });
  }
};

const submitQuestion = async () => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  const questionTextValue = questionText.value?.trim();
  if (!questionTextValue || !currentScene.value) return;

  try {
    const newQuestion = await addQuestion(
      currentScene.value.scene_id.toString(),
      questionTextValue
    );
    if (newQuestion) {
      questionText.value = "";
      selectedTab.value = "qa"; // Switch to Q&A tab
      refetchQA(); // Refresh Q&A data
      toast.add({
        title: "Question posted!",
        description: "Your question has been added to the Q&A section",
        color: "success",
      });
    }
  } catch (error) {
    console.error("Error submitting question:", error);
    toast.add({
      title: "Error",
      description: "Failed to post your question. Please try again.",
      color: "error",
    });
  }
};

const onAnswerAdded = (questionId: string, answer: string) => {
  refetchQA(); // Refresh Q&A data to show the new answer
};

// Card styling methods with radix colors
const getSelectedCardClasses = (index: number) => {
  const colors = [
    "bg-blue-3 border-blue-7 text-blue-12 dark:bg-blue-2 dark:border-blue-8 dark:text-blue-11",
    "bg-green-3 border-green-7 text-green-12 dark:bg-green-2 dark:border-green-8 dark:text-green-11",
    "bg-violet-3 border-violet-7 text-violet-12 dark:bg-violet-2 dark:border-violet-8 dark:text-violet-11",
    "bg-orange-3 border-orange-7 text-orange-12 dark:bg-orange-2 dark:border-orange-8 dark:text-orange-11",
  ];
  return colors[index % colors.length];
};

const getUnselectedCardClasses = (index: number) => {
  const colors = [
    "bg-blue-1 border-blue-6 text-blue-11 hover:bg-blue-2 dark:bg-blue-1 dark:border-blue-6 dark:text-blue-10 dark:hover:bg-blue-2",
    "bg-green-1 border-green-6 text-green-11 hover:bg-green-2 dark:bg-green-1 dark:border-green-6 dark:text-green-10 dark:hover:bg-green-2",
    "bg-violet-1 border-violet-6 text-violet-11 hover:bg-violet-2 dark:bg-violet-1 dark:border-violet-6 dark:text-violet-10 dark:hover:bg-violet-2",
    "bg-orange-1 border-orange-6 text-orange-11 hover:bg-orange-2 dark:bg-orange-1 dark:border-orange-6 dark:text-orange-10 dark:hover:bg-orange-2",
  ];
  return colors[index % colors.length];
};

// Watch for mode changes to show appropriate input
watch(isVoiceMode, (newValue) => {
  if (newValue) {
    showVoiceInput.value = true;
    showTextInput.value = false;
  } else {
    showTextInput.value = true;
    showVoiceInput.value = false;
  }
});

// Replace the hash-based scrolling logic with the composable
const { scrollAndHighlightElement } = useElementHighlight(() => {
  return selectedTab.value === "thoughts" ? isPending.value : isLoadingQA.value;
});

// Function to check if hash is for Q&A elements
const isQAHash = (hash: string) => {
  const elementId = hash.substring(1);
  return (
    elementId.startsWith("question-id-") || elementId.startsWith("answer-id-")
  );
};

// Function to handle Q&A hash navigation
const handleQAHashNavigation = async (hash: string) => {
  if (!isQAHash(hash)) return;

  console.log("Q&A hash detected, switching to Q&A tab");

  // Switch to Q&A tab
  selectedTab.value = "qa";

  // Wait for Q&A data to load
  await nextTick();

  // Wait for the query to be enabled and data to load
  if (!currentScene.value?.scene_id) {
    console.log("Waiting for scene data to load...");
    return;
  }

  // Wait for Q&A data to load
  const waitForQAData = () => {
    return new Promise<void>((resolve) => {
      const checkData = () => {
        if (!isLoadingQA.value && qaThreads.value.length > 0) {
          resolve();
        } else {
          setTimeout(checkData, 100);
        }
      };
      checkData();
    });
  };

  try {
    await waitForQAData();
    console.log("Q&A data loaded, highlighting element");
    await nextTick();
    scrollAndHighlightElement(hash.substring(1));
  } catch (error) {
    console.error("Error waiting for Q&A data:", error);
  }
};

// Watch for hash changes and handle Q&A navigation
watch(
  () => route.hash,
  async (hash) => {
    if (hash && isQAHash(hash)) {
      await handleQAHashNavigation(hash);
    }
  },
  { immediate: true }
);

// Watch for tab changes to handle hash-based scrolling (existing logic)
watch(
  () => selectedTab.value,
  (newTab) => {
    console.log("Tab changed to:", newTab);
    if (route.hash && !isQAHash(route.hash)) {
      console.log("Tab change with non-Q&A hash present:", route.hash);
      scrollAndHighlightElement(route.hash.substring(1));
    }
  }
);

// Handle initial Q&A hash on mount
onMounted(async () => {
  if (route.hash && isQAHash(route.hash)) {
    await handleQAHashNavigation(route.hash);
  }
});

function selectPrompt(prompt: (typeof thoughtPrompts)[0]) {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  selectedPrompt.value = prompt;
}
</script>

<style scoped>
/* Remove the highlight styles since they're now in common.css */
</style>
