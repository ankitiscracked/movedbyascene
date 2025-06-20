<template>
  <UButton
    variant="ghost"
    v-if="user && !isCurrentUser"
    @click="onFavoriteClick"
    class="text-stone-500 transition-colors cursor-pointer hover:text-pink-500 focus:outline-none p-2"
    :class="{ 'text-pink-500': favoritedByUser }"
    :title="favoritedByUser ? 'Remove from favorites' : 'Add to favorites'"
  >
    <UIcon
      class="w-5 h-5"
      :name="favoritedByUser ? 'i-ph-heart-fill' : 'i-ph-heart'"
    />
  </UButton>
</template>

<script setup lang="ts">
import type { Thought } from "~/types";

const props = defineProps<{
  thought: Thought;
}>();
const toast = useToast();
const { user } = useAuth();
const { toggleFavoriteThought, userFavorites } = useThoughts();

const isCurrentUser = computed(() => {
  return user.value && user.value?.id === props.thought.user_uid;
});

const favoritedByUser = computed(() => {
  return userFavorites.value?.some(
    (favorite) => favorite.thought_id === props.thought.thought_id
  );
});

const onFavoriteClick = async () => {
  try {
    const thoughtId = props.thought.thought_id.toString();
    await toggleFavoriteThought(thoughtId);
  } catch (error) {
    console.error("Error toggling favorite:", error);
    toast.add({ title: "Error toggling favorite" });
  }
};
</script>
