<template>
  <div
    class="flex items-center justify-center min-h-screen px-4 py-12 bg-stone-50 sm:px-6 lg:px-8"
  >
    <div class="w-full max-w-md space-y-8">
      <div class="text-center">
        <div
          class="flex items-center justify-center w-16 h-16 mx-auto bg-green-100 rounded-full"
        >
          <UIcon name="i-ph-popcorn" class="w-12 h-12 text-green-600" />
        </div>
        <h2 class="mt-6 text-3xl font-extrabold text-stone-900">
          Welcome to Moved by a Scene!
        </h2>
        <p class="mt-2 text-base text-stone-600">
          Get seated and ready to explore the world of extraordinary scenes.
        </p>
      </div>

      <div class="mt-8">
        <UButton
          class="relative flex justify-center w-full px-4 py-2 text-sm font-medium text-white border border-transparent rounded-md bg-stone-600 group hover:bg-stone-700 focus:outline-stone-700 focus:ring-2 focus:ring-offset-2 focus:ring-stone-500"
          @click="navigateToHome"
        >
          Get Started
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { user } = useAuth();
const router = useRouter();

async function navigateToHome() {
  router.push("/");
}

if (user.value) {
  router.push("/");
}

definePageMeta({
  layout: false,
});
</script>
