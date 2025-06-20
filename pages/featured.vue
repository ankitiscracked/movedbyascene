<template>
  <div class="px-6 lg:px-8 max-sm:mb-8 lg:w-[90%] mx-auto">
    <div class="text-center">
      <p class="text-2xl font-normal text-stone-800 dark:text-stone-400">
        Explore curated movie scenes and engage with other
        <span class="italic">scene</span>philes
      </p>
    </div>

    <div class="mt-8">
      <ScenesGrid />
    </div>
  </div>
</template>

<script setup>
import { useAuth } from "~/composables/useAuth";

const { user } = useAuth();
</script>
