<template>
  <div class="flex flex-col w-[90%] lg:w-[80%] mx-auto">
    <main class="flex flex-col mt-6 lg:mt-8">
      <!-- Element Tabs -->
      <div class="mb-6 lg:mb-8">
        <!-- Desktop: Traditional tabs -->
        <div
          class="flex-shrink-0 hidden gap-2 p-0.5 overflow-x-auto rounded-full border-stone-100 border-1 bg-stone-50 md:flex scrollbar-hide"
        >
          <button
            v-for="element in FILM_ELEMENTS"
            :key="element.value"
            @click="selectedElement = element.value"
            class="px-4 py-1.5 rounded-full text-sm cursor-pointer font-medium transition-colors flex-1 whitespace-nowrap"
            :class="[
              '',
              selectedElement === element.value
                ? [
                    getElementBgClass(element.value),
                    getElementFgClass(element.value),
                  ]
                : 'text-stone-800 hover:bg-stone-200',
            ]"
          >
            {{ element.label }}
          </button>
        </div>

        <!-- Mobile: Pills layout -->
        <div class="flex flex-wrap gap-2.5 md:hidden">
          <button
            v-for="element in filmElementTabs"
            :key="element.value"
            @click="selectedElement = element.value"
            :class="[
              'px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors',
              selectedElement === element.value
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

      <!-- Loading State -->

      <div v-if="isPending" class="h-[calc(100vh-22rem)]">
        <LoadingStateView />
      </div>

      <!-- No Thoughts State -->
      <div
        v-else-if="thoughts?.length === 0"
        class="flex flex-col items-center justify-center h-[calc(100vh-22rem)]"
      >
        <UIcon name="i-ph-lightbulb" class="mb-4 text-4xl text-stone-500" />
        <p class="mb-2 text-stone-600">
          No thoughts yet for this film element.
        </p>
      </div>

      <!-- Thoughts Grid -->
      <div v-else class="mb-16 thoughts-masonry-grid">
        <template v-for="thought in thoughts" :key="thought.id">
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

// Tabs for film elements
const filmElementTabs = computed(() => {
  return FILM_ELEMENTS.map((element) => {
    return {
      label: element.label,
      slot: element.value,
      value: element.value,
    };
  });
});

const selectedElement = ref(FILM_ELEMENTS[0].value);

const { data: thoughts, isPending } = useQuery({
  queryKey: ["thoughts", selectedElement],
  queryFn: async () => await getThoughtsByFilmElement(selectedElement.value),
  staleTime: 1000 * 60 * 5, // 5 minutes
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
  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
}

.scrollbar-hide::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}
</style>
