<template>
  <UCard class="h-full border-[1.4px] border-stone-200">
    <template #header>
      <div class="flex items-center gap-2">
        <UAvatar :src="thought.user.avatar_url" :alt="thought.user.username" />
        <div>
          <p class="font-medium">{{ thought.user.username }}</p>
          <p class="text-sm text-stone-500">
            {{ formatDate(thought.created_at) }}
          </p>
        </div>
      </div>
    </template>
    <div class="flex justify-center">
      <audio v-if="signedAudioUrl" controls class="w-full">
        <source :src="signedAudioUrl" />
        Your browser does not support the audio element.
      </audio>
      <div v-else class="text-gray-400 text-sm py-4">Loading audio…</div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type { Thought } from "~/types";

const props = defineProps<{
  thought: Thought;
}>();

const { $supabase } = useNuxtApp();
const signedAudioUrl = ref<string | null>(null);

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
};

// Get file path from the audio URL
const getFilePath = computed(() => {
  if (!props.thought.audio_url) return null;

  // Extract the last two path fragments from the URL
  const urlParts = props.thought.audio_url.split("/");
  if (urlParts.length < 2) return null;

  return `${urlParts[urlParts.length - 2]}/${urlParts[urlParts.length - 1]}`;
});

// Fetch signed URL when component is mounted
onMounted(async () => {
  if (!getFilePath.value) return;

  try {
    // Call the edge function to get a signed URL
    const { data, error } = await $supabase.functions.invoke("get-signed-url", {
      body: { path: getFilePath.value },
    });

    if (error) {
      console.error("Error getting signed URL:", error);
      return;
    }

    if (data && data.signedUrl) {
      signedAudioUrl.value = data.signedUrl;
    }
  } catch (error) {
    console.error("Error invoking edge function:", error);
  }
});
</script>
