<template>
  <UButton
    variant="ghost"
    size="sm"
    :icon="isDark ? 'i-ph-sun' : 'i-ph-moon'"
    class="cursor-pointer text-stone-600 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
    @click="toggleDarkMode"
    :ui="{
      base: 'w-8 h-8 centered',
    }"
  />
</template>

<script setup lang="ts">
const isDark = ref(false);

// Initialize dark mode state from localStorage
onMounted(() => {
  isDark.value =
    localStorage.getItem("darkMode") === "true" ||
    (!localStorage.getItem("darkMode") &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  updateDarkMode();
});

const toggleDarkMode = () => {
  isDark.value = !isDark.value;
  updateDarkMode();
  localStorage.setItem("darkMode", isDark.value.toString());
};

const updateDarkMode = () => {
  if (isDark.value) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
};
</script>
