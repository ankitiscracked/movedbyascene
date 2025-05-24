<template>
  <UApp>
    <div class="flex flex-col min-h-screen">
      <div class="flex-1 h-full">
        <header class="flex flex-col items-center">
          <div class="flex items-center justify-between py-2 w-[80%] mx-auto">
            <NuxtLink
              to="/"
              class="flex items-center mr-8 text-xl font-bold text-stone-800"
            >
              <UIcon
                name="i-ph-film-slate"
                class="mr-2 text-2xl text-stone-700"
              />
              Moved By A Scene
            </NuxtLink>
            <div>
              <template v-if="user">
                <UDropdownMenu :items="userMenuItems">
                  <UButton
                    variant="ghost"
                    color="gray"
                    class="flex items-center gap-2 py-2 cursor-pointer"
                  >
                    <UAvatar
                      :src="
                        appUser?.avatar_url || user?.user_metadata?.avatar_url
                      "
                      :alt="appUser?.full_name || user?.email"
                      size="sm"
                    />
                    <span>{{ appUser?.full_name || user?.email }}</span>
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
                  class="ml-2 text-white bg-stone-800 hover:bg-stone-700"
                >
                  Sign Up
                </UButton>
              </template>
            </div>
          </div>
          <div class="flex items-center">
            <!-- Main Navigation -->
            <nav class="flex items-center space-x-6">
              <UButton
                variant="outline"
                class="border-none text-stone-500 hover:text-stone-900"
                :class="{
                  'font-bold bg-stone-100 text-stone-700': activeTab === '/',
                }"
                @click="navigateTo('/')"
              >
                Scene of the day
              </UButton>
              <UButton
                variant="outline"
                class="border-none text-stone-500 hover:text-stone-900"
                :class="{
                  'font-bold bg-stone-100 text-stone-700':
                    activeTab === '/elements',
                }"
                @click="navigateTo('/elements')"
              >
                Film Elements
              </UButton>
            </nav>
          </div>
        </header>

        <slot />
      </div>
      <footer
        class="flex items-center justify-center gap-3 mt-auto mb-4 place-items-end"
      >
        <span class="flex items-center text-xs">
          Hand knitted with <UIcon name="i-ph-heart" class="mx-1" /> by
          <a
            href="https://twitter.com/ankitiscracked"
            target="_blank"
            class="ml-1"
            >ankit</a
          >
        </span>
        <span> • </span>
        <NuxtLink
          to="/about"
          class="text-sm text-stone-500 hover:text-stone-700 hover:font-normal"
          >About</NuxtLink
        >
      </footer>
    </div>
    <!-- Auth Modal -->
    <UDrawer v-model:open="showAuthModal" :ui="{ width: 'max-w-md' }">
      <template #content>
        <AuthForm
          :initial-mode="authModalMode"
          :onAuthSuccess="onAuthSuccess"
        />
      </template>
    </UDrawer>
  </UApp>
</template>

<script setup lang="ts">
const { user, appUser, signOut } = useAuth();
const router = useRouter();

// Auth modal state
const showAuthModal = ref(false);
const authModalMode = ref("login");

// Active tab tracking
const route = useRoute();
const activeTab = ref("");

// Initialize auth and scenes
onMounted(async () => {
  // Set initial active tab based on current route
  updateActiveTab();
});

// Watch for route changes to update active tab
watch(
  () => route.path,
  () => {
    updateActiveTab();
  }
);

// Helper to determine active tab based on route
const updateActiveTab = () => {
  if (route.path === "/" || route.path.startsWith("/scenes/")) {
    activeTab.value = "/";
  } else if (route.path.startsWith("/elements")) {
    activeTab.value = "/elements";
  } else {
    activeTab.value = route.path;
  }
};

// Modal controls
const openAuthModal = (mode: "login" | "signup") => {
  authModalMode.value = mode;
  showAuthModal.value = true;
};

const onAuthSuccess = () => {
  showAuthModal.value = false;
};

// Navigation function for tab buttons
const navigateTo = (path: string) => {
  router.push(path);
  // Active tab will be updated by the route watcher
};

// User dropdown menu
const userMenuItems = computed(() => [
  [
    {
      label: "Your Profile",
      icon: "i-heroicons-user",
      onSelect: () => router.push(`/profile/${user.value?.id}`),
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
