<template>
  <div class="container px-4 py-8 mx-auto">
    <div class="mb-8 text-center">
      <p class="text-2xl font-normal text-stone-800 dark:text-stone-400">
        Explore curated movie scenes and engage with other scenephiles
      </p>
    </div>

    <ScenesGrid />
  </div>
</template>

<script setup>
import { useAuth } from "~/composables/useAuth";

const { user } = useAuth();
</script>
