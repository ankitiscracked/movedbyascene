<template>
  <div class="w-full px-4 py-8">
    <div v-if="loading" class="flex justify-center items-center min-h-[50vh]">
      <UIcon name="uil:spinner" class="animate-spin w-8 h-8" />
    </div>

    <div v-else-if="error" class="text-center text-red-500">
      {{ error }}
    </div>

    <div v-else class="flex flex-col gap-8 mx-auto">
      <!-- Profile Sidebar -->
      <div class="border-1 border-stone-200 rounded-md w-[60%] mx-auto">
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6">
          <div class="flex flex-col items-center text-center mb-6">
            <UAvatar
              :src="profileUser?.avatar_url"
              :alt="profileUser?.full_name"
              class="w-32 h-32 mb-4"
            />
            <h2 class="mt-4 text-xl font-bold">{{ profileUser?.full_name }}</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Member since {{ formatDate(profileUser?.created_at) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="w-[80%] mx-auto">
        <!-- Tabs using Nuxt UI UTab -->
        <UTabs :items="tabItems" variant="link" :ui="{ trigger: 'grow' }">
          <!-- Tab Content -->
          <template #thoughts="{ item }">
            <div
              v-if="userThoughts && userThoughts.length > 0"
              class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4"
            >
              <template v-for="thought in userThoughts" :key="thought.id">
                <TextThoughtCard
                  v-if="thought.content"
                  :thought="thought"
                  @favorite="toggleFavorite"
                />
                <VoiceThoughtCard
                  v-else-if="thought.audio_url"
                  :thought="thought"
                  @favorite="toggleFavorite"
                />
              </template>
            </div>
            <div v-else class="text-center py-12 text-gray-500">
              This user hasn't shared any thoughts yet.
            </div>
          </template>

          <!-- Favorites Tab -->
          <template #favorites="{ item }">
            <div
              v-if="favoriteThoughts && favoriteThoughts.length > 0"
              class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4"
            >
              <template v-for="thought in favoriteThoughts" :key="thought.id">
                <TextThoughtCard
                  v-if="thought.content"
                  :thought="thought"
                  @favorite="toggleFavorite"
                />
                <VoiceThoughtCard
                  v-else-if="thought.audio_url"
                  :thought="thought"
                  @favorite="toggleFavorite"
                />
              </template>
            </div>
            <div v-else class="text-center py-12 text-gray-500">
              No favorite thoughts yet.
            </div>
          </template>
        </UTabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useDateFormat } from "@vueuse/core";
import { useAuth } from "~/composables/useAuth";
import { useThoughts } from "~/composables/useThoughts";
import type { User, Thought } from "~/types";

const { $supabase } = useNuxtApp();

const route = useRoute();
const userId = computed(() => route.params.id as string);
const { user: currentUser } = useAuth();
const { fetchUserThoughts, fetchUserFavorites, toggleFavoriteThought } =
  useThoughts();

const loading = ref(true);
const error = ref<string | null>(null);
const profileUser = ref<User | null>(null);
const userThoughts = ref<Thought[]>([]);
const favoriteThoughts = ref<Thought[]>([]);
const activeTab = ref("thoughts");

const tabItems = [
  {
    name: "thoughts",
    label: "Thoughts",
    icon: "i-heroicons-chat-bubble-bottom",
    slot: "thoughts",
  },
  {
    name: "favorites",
    label: "Favorites",
    icon: "i-heroicons-star",
    slot: "favorites",
  },
];

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return useDateFormat(new Date(dateString), "MMMM D, YYYY").value;
};

const toggleFavorite = async (thoughtId: string) => {
  try {
    await toggleFavoriteThought(thoughtId);
    // Refresh favorites list
    favoriteThoughts.value = await fetchUserFavorites(userId.value);
  } catch (err) {
    console.error("Error toggling favorite:", err);
  }
};

onMounted(async () => {
  try {
    loading.value = true;

    // Fetch user profile, thoughts, and favorites
    const { data: userData, error: userError } = await $supabase
      .from("users")
      .select("*")
      .eq("auth_uid", userId.value)
      .single();

    if (userError) throw userError;
    if (!userData) throw new Error("User not found");

    profileUser.value = userData as User;

    // Fetch thoughts by this user
    userThoughts.value = await fetchUserThoughts(userId.value);

    // Fetch favorites by this user
    favoriteThoughts.value = await fetchUserFavorites(userId.value);
  } catch (err: any) {
    console.error("Error loading profile:", err);
    error.value = err.message || "Failed to load profile";
  } finally {
    loading.value = false;
  }
});
</script>
