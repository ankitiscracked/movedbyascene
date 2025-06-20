<template>
  <div class="flex flex-col w-[90%] mx-auto max-sm:mb-4">
    <main class="flex flex-col">
      <div class="flex items-start justify-end mb-4 gap-2">
        <div
          v-if="selectedElements.length > 0"
          class="flex flex-1 flex-wrap gap-2"
        >
          <div
            v-for="element in selectedElements"
            :key="element"
            class="flex items-center gap-1.5 px-3 py-1 rounded-full text-sm"
            :class="[getElementBgClass(element), getElementFgClass(element)]"
          >
            {{ FILM_ELEMENTS.find((e) => e.value === element)?.label }}
            <button
              @click="removeElement(element)"
              class="hover:font-bold rounded-full cursor-pointer flex items-center justify-center"
            >
              <UIcon name="i-ph-x" class="text-sm hover:font-bold" />
            </button>
          </div>
        </div>
        <!-- Filter Button and Popup -->
        <UPopover v-model="isFilterPopupOpen">
          <button
            class="flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
          >
            <UIcon name="i-ph-funnel" class="text-lg" />
            <span class="text-sm font-medium">Filter Elements</span>
            <UIcon
              :name="isFilterPopupOpen ? 'i-ph-caret-up' : 'i-ph-caret-down'"
              class="text-sm"
            />
          </button>

          <template #content>
            <div class="p-4 w-80">
              <div class="flex flex-col gap-3">
                <div class="flex items-center justify-between">
                  <h3 class="font-medium text-stone-800">Filter by Elements</h3>
                  <button
                    @click="clearFilters"
                    class="text-sm text-stone-600 hover:text-stone-800 cursor-pointer hover:underline"
                  >
                    Clear all
                  </button>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="element in FILM_ELEMENTS"
                    :key="element.value"
                    @click="toggleElement(element.value)"
                    class="px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer"
                    :class="[
                      selectedElements.includes(element.value)
                        ? [
                            getElementBgClass(element.value),
                            getElementFgClass(element.value),
                          ]
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200',
                    ]"
                  >
                    {{ element.label }}
                  </button>
                </div>
              </div>
            </div>
          </template>
        </UPopover>
      </div>
      <!-- Loading State -->
      <div v-if="isPending" class="mb-16 thoughts-masonry-grid">
        <!-- Generate 6 skeleton cards with varying heights to simulate masonry layout -->
        <div
          v-for="i in 6"
          :key="i"
          class="bg-white rounded-lg border border-stone-200 p-4 mb-4"
        >
          <!-- Skeleton User Info -->
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-stone-200 animate-pulse" />
            <div class="flex-1">
              <div class="h-4 w-32 bg-stone-200 rounded animate-pulse mb-2" />
              <div class="h-3 w-24 bg-stone-200 rounded animate-pulse" />
            </div>
          </div>

          <!-- Skeleton Element Tags -->
          <div class="flex flex-wrap gap-2 mb-4">
            <div class="h-6 w-20 bg-stone-200 rounded-full animate-pulse" />
            <div class="h-6 w-24 bg-stone-200 rounded-full animate-pulse" />
          </div>

          <!-- Skeleton Thought Content -->
          <div class="space-y-2 mb-4">
            <div class="h-4 w-full bg-stone-200 rounded animate-pulse" />
            <div class="h-4 w-5/6 bg-stone-200 rounded animate-pulse" />
            <div class="h-4 w-4/6 bg-stone-200 rounded animate-pulse" />
            <!-- Varying number of lines based on index to create masonry effect -->
            <template v-if="i % 2 === 0">
              <div class="h-4 w-3/4 bg-stone-200 rounded animate-pulse" />
              <div class="h-4 w-2/3 bg-stone-200 rounded animate-pulse" />
            </template>
          </div>

          <!-- Skeleton Action Buttons -->
          <div
            class="flex items-center gap-4 mt-4 pt-4 border-t border-stone-100"
          >
            <div class="h-8 w-20 bg-stone-200 rounded animate-pulse" />
            <div class="h-8 w-20 bg-stone-200 rounded animate-pulse" />
          </div>
        </div>
      </div>

      <!-- No Thoughts State -->
      <div
        v-else-if="thoughts?.length === 0"
        class="flex flex-col items-center justify-center h-[calc(100vh-22rem)]"
      >
        <UIcon name="i-ph-lightbulb" class="mb-4 text-4xl text-stone-500" />
        <p class="mb-2 text-stone-600">
          {{
            selectedElements.length > 0
              ? "No thoughts found for the selected elements."
              : "No thoughts available yet."
          }}
        </p>
      </div>

      <!-- Thoughts Grid -->
      <div v-else class="thoughts-masonry-grid">
        <template v-for="thought in sortedThoughts" :key="thought.id">
          <ElementThoughtCard :thought="thought" />
        </template>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { FILM_ELEMENTS } from "~/utils/constants";
import { useQuery } from "@tanstack/vue-query";

const { getThoughtsByFilmElement } = useThoughts();

// Filter state
const isFilterPopupOpen = ref(false);
const selectedElements = ref<string[]>([]);

// Toggle element selection
const toggleElement = (elementValue: string) => {
  const index = selectedElements.value.indexOf(elementValue);
  if (index === -1) {
    selectedElements.value.push(elementValue);
  } else {
    selectedElements.value.splice(index, 1);
  }
};

// Remove single element
const removeElement = (elementValue: string) => {
  selectedElements.value = selectedElements.value.filter(
    (e) => e !== elementValue
  );
};

// Clear all filters
const clearFilters = () => {
  selectedElements.value = [];
};

// Get all thoughts or filtered thoughts
const { data: thoughts, isPending } = useQuery({
  queryKey: ["thoughts", selectedElements],
  queryFn: async () => {
    if (selectedElements.value.length === 0) {
      // Get all thoughts when no filters are selected
      const allThoughts = await Promise.all(
        FILM_ELEMENTS.map((element) => getThoughtsByFilmElement(element.value))
      );
      return allThoughts.flat();
    }

    // Get thoughts for selected elements
    const filteredThoughts = await Promise.all(
      selectedElements.value.map((element) => getThoughtsByFilmElement(element))
    );
    return filteredThoughts.flat();
  },
  staleTime: 1000 * 60 * 5, // 5 minutes
});

// Sort thoughts by date in descending order
const sortedThoughts = computed(() => {
  if (!thoughts.value) return [];
  return [...thoughts.value].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
});

// Get element background class
const getElementBgClass = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.bgClass : "bg-gray-100";
};

// Get element foreground (text) class
const getElementFgClass = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.fgClass : "text-gray-800";
};

// Add to head
useHead({
  title: "Film Elements - MovedByAScene",
  meta: [
    {
      name: "description",
      content:
        "Browse thoughts by film elements like cinematography, script, color, and more",
    },
  ],
});
</script>

<style scoped>
@import "~/assets/common.css";
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
