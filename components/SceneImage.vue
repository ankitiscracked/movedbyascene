<template>
  <!-- Loading State -->
  <div v-if="isPending" class="aspect-video">
    <LoadingStateView />
  </div>

  <!-- Scene Image -->
  <CustomImage
    v-else-if="signedImageUrl && scene"
    :image-url="signedImageUrl"
    :scene="scene"
  />

  <!-- Error State -->
  <div
    v-else
    class="flex flex-col items-center justify-center dark:bg-stone-900 aspect-video rounded-xl bg-white/10 backdrop-blur-sm"
  >
    <UIcon
      name="i-ph-image-broken"
      class="mb-4 text-4xl text-stone-600 lg:text-6xl dark:text-stone-300"
    />
    <h1
      class="mb-2 text-xl font-bold text-stone-800 lg:text-2xl dark:text-stone-100"
    >
      Scene Image Not Available
    </h1>
    <p
      class="max-w-md text-sm text-center text-stone-600 lg:text-base dark:text-stone-300"
    >
      Unable to load the scene image at this time.
    </p>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import type { Scene } from "~/types";

const props = defineProps<{
  scene: Scene | null | undefined;
  date: string;
}>();

const { $supabase } = useNuxtApp();

const expirySeconds = 1000 * 60 * 60 * 12; // 12 hours

const { data: signedImageUrl, isPending } = useQuery({
  queryKey: ["sceneImage", props.date],
  queryFn: async () => await generateImageUrl(),
  enabled: computed(() => !!props.scene),
  staleTime: expirySeconds, // 12 hours
});

// Generate signed URL for scene image
const generateImageUrl = async () => {
  try {
    const imageFileName = `${props.date}.jpg`;

    // Generate signed URL
    const { data: signedUrlData } = await $supabase.storage
      .from("scenes")
      .createSignedUrl(imageFileName, expirySeconds); // 1 hour expiry

    return signedUrlData?.signedUrl;
  } catch (error) {
    console.error("Error generating signed URL for scene image:", error);
    throw error;
  }
};
</script>
