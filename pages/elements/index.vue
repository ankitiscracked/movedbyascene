<template>
  <div class="flex flex-col w-[80%] mx-auto">
    <main class="flex flex-col mt-8">
      <h1 class="text-2xl font-bold mb-6">Film Elements</h1>
      
      <!-- Element Tabs -->
      <div class="mb-8">
        <UTabs v-model="selectedElement" :items="filmElementTabs" />
      </div>
      
      <!-- Loading State -->
      <div v-if="loading" class="flex items-center justify-center h-64">
        <UIcon name="i-heroicons-arrow-path" class="text-4xl animate-spin" />
      </div>
      
      <!-- No Thoughts State -->
      <div v-else-if="!thoughts.length" class="flex flex-col items-center justify-center h-64">
        <p class="text-stone-600 mb-2">No thoughts found for this element.</p>
        <UButton to="/" variant="ghost">Back to Home</UButton>
      </div>
      
      <!-- Thoughts Grid -->
      <div v-else class="grid 2xl:grid-cols-3 xl:grid-cols-2 gap-6 mb-16">
        <UCard v-for="thought in thoughts" :key="thought.id" class="h-full">
          <template #header>
            <div class="flex items-center gap-2">
              <UAvatar :src="thought.user.avatar_url" :alt="thought.user.username" />
              <div>
                <p class="font-medium">{{ thought.user.username }}</p>
                <p class="text-sm text-stone-700">
                  {{ formatDate(thought.created_at) }}
                </p>
              </div>
            </div>
          </template>
          
          <!-- Thought Content -->
          <div>
            <!-- Text Thought -->
            <div v-if="thought.content">
              <p class="text-stone-700 font-medium">{{ thought.content }}</p>
            </div>
            
            <!-- Voice Thought -->
            <div v-else-if="thought.audio_url" class="flex justify-center mb-3">
              <audio controls class="w-full">
                <source :src="thought.audio_url" />
                Your browser does not support the audio element.
              </audio>
            </div>
            
            <!-- Film Elements -->
            <div class="mt-3 flex flex-wrap gap-1">
              <UBadge 
                v-for="element in thought.film_elements" 
                :key="element"
                color="primary"
                variant="soft"
                size="xs"
              >
                {{ getElementLabel(element) }}
              </UBadge>
            </div>
            
            <!-- Scene Info -->
            <div class="mt-4 border-t border-stone-100 pt-3">
              <p class="text-sm font-medium">{{ thought.scene.title }}</p>
              <p class="text-xs text-stone-500">{{ thought.scene.movie_title }}</p>
            </div>
          </div>
          
          <template #footer>
            <UButton 
              size="xs" 
              variant="ghost" 
              :to="`/scenes/${getSceneDate(thought.scene_id)}`"
              icon="i-heroicons-arrow-right"
              class="text-xs"
            >
              View Scene
            </UButton>
          </template>
        </UCard>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { FILM_ELEMENTS } from '~/utils/constants';
import { useThoughts } from '~/composables/useThoughts';

const { getThoughtsByFilmElement } = useThoughts();
const { scenes } = useScenes();

const loading = ref(false);
const thoughts = ref<any[]>([]);

// Tabs for film elements
const filmElementTabs = computed(() => {
  return FILM_ELEMENTS.map(element => {
    return {
      label: element.label,
      slot: element.value,
      value: element.value,
    };
  });
});

const selectedElement = ref(FILM_ELEMENTS[0].value);

// Watch for element changes
watch(selectedElement, async (newValue) => {
  await fetchThoughtsByElement(newValue);
});

// Format date
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Get element label
const getElementLabel = (elementValue: string) => {
  const element = FILM_ELEMENTS.find(elem => elem.value === elementValue);
  return element ? element.label : elementValue;
};

// Get scene date from scene_id for routing
const getSceneDate = (sceneId: string) => {
  const scene = scenes.value.find(s => s.scene_id.toString() === sceneId);
  return scene ? scene.date_featured : '';
};

// Fetch thoughts by element
const fetchThoughtsByElement = async (element: string) => {
  loading.value = true;
  try {
    const data = await getThoughtsByFilmElement(element);
    thoughts.value = data || [];
  } catch (error) {
    console.error('Error fetching thoughts by element:', error);
  } finally {
    loading.value = false;
  }
};

// On mount
onMounted(async () => {
  await fetchThoughtsByElement(selectedElement.value);
});

// Add to head
useHead({
  title: 'Film Elements - MovedByAScene',
  meta: [
    { name: 'description', content: 'Browse thoughts by film elements like cinematography, script, color, and more' }
  ]
});
</script>