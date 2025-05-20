<template>
  <UApp>
    <header class="border-b border-stone-200 bg-white">
      <div
        class="flex items-center justify-between px-4 py-2 sm:px-6 lg:px-8 w-[80%] mx-auto"
      >
        <div class="flex items-center">
          <NuxtLink
            to="/"
            class="flex items-center text-xl font-bold text-stone-800 mr-8"
          >
            <UIcon name="i-ph-film-slate" class="text-2xl text-stone-700 mr-2" />
            Moved By A Scene
          </NuxtLink>
          
          <!-- Main Navigation -->
          <nav class="flex items-center space-x-6">
            <NuxtLink to="/" class="text-stone-700 hover:text-stone-900">Home</NuxtLink>
            <NuxtLink to="/elements" class="text-stone-700 hover:text-stone-900">Film Elements</NuxtLink>
          </nav>
        </div>
        
        <div>
          <template v-if="user">
            <UDropdownMenu :items="userMenuItems">
              <UButton
                variant="ghost"
                color="gray"
                class="flex items-center gap-2 py-2 cursor-pointer"
              >
                <UAvatar
                  :src="appUser?.avatar_url || user?.user_metadata?.avatar_url"
                  :alt="appUser?.username || user?.email"
                  size="sm"
                />
                <span>{{ appUser?.username || user?.email }}</span>
                <UIcon name="i-heroicons-chevron-down" />
              </UButton>

              <template #logout>
                <UButton
                  variant="ghost"
                  class="flex items-center gap-2 py-2 cursor-pointer"
                  @click="signOut()"
                >
                  <UIcon name="i-heroicons-arrow-right-on-rectangle" />
                  Sign Out
                </UButton>
              </template>
            </UDropdownMenu>
          </template>
          <template v-else>
            <UButton
              variant="ghost"
              @click="openAuthModal('login')"
              class="text-stone-700 hover:text-stone-900"
            >
              Sign In
            </UButton>
            <UButton
              color="gray"
              @click="openAuthModal('signup')"
              class="bg-stone-800 text-white hover:bg-stone-700 ml-2"
            >
              Sign Up
            </UButton>
          </template>
        </div>
      </div>
    </header>

    <slot />

    <!-- Auth Modal -->
    <UDrawer v-model:open="showAuthModal" :ui="{ width: 'max-w-md' }">
      <template #content>
        <AuthForm
          :initial-mode="authModalMode"
          @close="showAuthModal = false"
          @success="onAuthSuccess"
        />
      </template>
    </UDrawer>
  </UApp>
</template>

<script setup lang="ts">
const { user, appUser, signOut, init } = useAuth();
const { scenes, fetchScenes } = useScenes();
const router = useRouter();

// Auth modal state
const showAuthModal = ref(false);
const authModalMode = ref("login");

// Initialize auth and scenes
onMounted(async () => {
  await init();
});

// Modal controls
const openAuthModal = (mode: "login" | "signup") => {
  authModalMode.value = mode;
  showAuthModal.value = true;
};

const onAuthSuccess = () => {
  showAuthModal.value = false;
};

// User dropdown menu
const userMenuItems = computed(() => [
  [
    {
      label: "Your Profile",
      icon: "i-heroicons-user",
      click: () => router.push(`/profile/${user.value?.id}`),
    },
    {
      label: "Settings",
      icon: "i-heroicons-cog",
      click: () => router.push("/settings"),
    },
  ],
  [
    {
      label: "Sign Out",
      icon: "i-heroicons-arrow-right-on-rectangle",
      slot: "logout",
    },
  ],
]);
</script>
