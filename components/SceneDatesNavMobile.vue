<template>
  <div
    v-if="scenes && scenes.length > 0"
    class="w-1/2 mx-auto mt-4 mb-4 lg:hidden"
  >
    <USelect
      v-model="selectedScene"
      :items="sceneOptions"
      placeholder="Select a scene..."
      class="w-full"
      @change="handleSceneChange"
    />
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const selectedScene = ref("");

// Scene Options for Mobile Select
const sceneOptions = computed(() => {
  if (!scenes.value) return [];
  return scenes.value.map((scene) => ({
    label: formatDate(scene.date_featured),
    value: scene.date_featured,
  }));
});

// Scene Navigation Handler
const handleSceneChange = (event: any) => {
  router.push(`/scenes/${selectedScene.value}`);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};

// Initialize selected scene based on current route
onMounted(() => {
  if (route.params.date) {
    selectedScene.value = route.params.date as string;
  }
});

// Watch for route changes to update selected scene
watch(
  () => route.params.date,
  (newDate) => {
    if (newDate) {
      selectedScene.value = newDate as string;
    }
  }
);

const { scenes } = useScenes();
</script>
