<template>
  <UApp>
    <div class="flex flex-col min-h-screen bg-white dark:bg-stone-900">
      <div class="flex-1 h-full">
        <header
          class="flex flex-col items-center sticky top-0 z-10 bg-white dark:bg-stone-900/50 backdrop-blur-sm border-b border-stone-100 dark:border-stone-800"
        >
          <div
            class="flex items-center justify-between py-4 w-full px-4 lg:w-[80%] lg:mx-auto lg:px-0"
          >
            <NuxtLink
              to="/"
              class="flex items-center text-lg font-bold text-stone-800 dark:text-stone-100 lg:mr-8 lg:text-xl"
            >
              <UIcon
                name="i-ph-panorama-fill"
                class="mr-2 text-2xl text-stone-700 dark:text-stone-300 lg:text-3xl"
              />
              <span class="hidden ml-1 sm:inline">Moved By A Scene</span>
              <span class="sm:hidden">MBAS</span>
            </NuxtLink>
            <div
              class="lg:flex lg:items-center"
              v-if="
                $route.path !== '/about' && !$route.path.startsWith('/admin')
              "
            >
              <!-- Desktop Navigation -->
              <nav class="hidden lg:flex items-center space-x-6">
                <UButton
                  variant="outline"
                  size="md"
                  class="border-none text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-300"
                  :class="{
                    'font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200':
                      activeTab === '/featured',
                  }"
                  @click="navigateTo('/featured')"
                >
                  <UIcon name="i-ph-image" />
                  Featured Scenes
                </UButton>
                <UButton
                  variant="outline"
                  size="md"
                  class="border-none text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                  :class="{
                    'font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200':
                      activeTab === '/upcoming-scenes',
                  }"
                  @click="navigateTo('/upcoming-scenes')"
                >
                  <UIcon name="i-ph-film-strip" />
                  Upcoming Scenes
                </UButton>
                <UButton
                  variant="outline"
                  size="md"
                  class="border-none text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                  :class="{
                    'font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200':
                      activeTab === '/community',
                  }"
                  @click="navigateTo('/community')"
                >
                  <UIcon name="i-ph-users" />
                  Community
                </UButton>
              </nav>

              <MobileMainNav class="lg:hidden" />

              <!-- Mobile Navigation -->
            </div>

            <div class="flex items-center gap-2">
              <template v-if="user">
                <UDropdownMenu :items="userMenuItems">
                  <UButton
                    variant="ghost"
                    color="neutral"
                    class="flex items-center gap-2 cursor-pointer"
                  >
                    <UAvatar
                      v-if="appUser?.profile_picture_exists"
                      :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${user?.id}_thumbnail.png`"
                      :alt="appUser?.full_name || user?.email"
                      size="md"
                    />
                    <UAvatar
                      v-else
                      :alt="appUser?.full_name || user?.email"
                      size="md"
                    />

                    <UIcon name="i-heroicons-chevron-down" />
                  </UButton>
                </UDropdownMenu>
              </template>
              <template v-else>
                <UButton
                  variant="ghost"
                  @click="openAuthModal('login')"
                  size="md"
                >
                  Sign In
                </UButton>
                <UButton
                  size="md"
                  @click="openAuthModal('signup')"
                  class="hidden lg:block"
                >
                  Sign Up
                </UButton>
              </template>
            </div>
          </div>
          <!-- Desktop Navigation -->
        </header>

        <div class="my-4">
          <slot />
        </div>
      </div>
      <footer
        class="flex items-center justify-center gap-3 mt-auto mb-4 place-items-end text-stone-600 dark:text-stone-400"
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
          class="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:font-normal"
          >About</NuxtLink
        >
        <span> • </span>
        <button
          @click="openFeatureRequestModal"
          class="text-sm cursor-pointer text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:font-normal"
        >
          Request Feature
        </button>
      </footer>
    </div>
    <!-- Auth Modal -->
    <UDrawer v-model:open="showAuthModal">
      <template #content>
        <AuthForm
          :initial-mode="authModalMode"
          :onAuthSuccess="onAuthSuccess"
          @close="showAuthModal = false"
        />
      </template>
    </UDrawer>

    <!-- Feature Request Modal -->
    <UDrawer v-model:open="showFeatureRequestModal">
      <template #content>
        <FeatureRequestForm
          @close="closeFeatureRequestModal"
          @success="onFeatureRequestSuccess"
        />
      </template>
    </UDrawer>
  </UApp>
</template>

<script setup lang="ts">
const { user, appUser, signOut } = useAuth();
const router = useRouter();
const { profilePictureUrl } = useUserDetails(user.value?.id);
// Auth modal state
const authModalMode = ref("login");
const { showAuthModal } = useAuth();

// Feature request modal state
const showFeatureRequestModal = ref(false);

// Active tab tracking
const route = useRoute();
const activeTab = ref("");

// Mobile Navigation State
const selectedTab = ref("/");

// Initialize auth and scenes
onMounted(async () => {
  // Set initial active tab based on current route
  updateActiveTab();
  updateSelectedTab();
});

// Watch for route changes to update active tab
watch(
  () => route.path,
  () => {
    updateActiveTab();
    updateSelectedTab();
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

// Helper to update mobile selected tab
const updateSelectedTab = () => {
  if (route.path.startsWith("/elements")) {
    selectedTab.value = "/elements";
  } else {
    selectedTab.value = "/";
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

// Feature request modal controls
const openFeatureRequestModal = () => {
  if (!user.value) {
    openAuthModal("login");
    return;
  }
  showFeatureRequestModal.value = true;
};

const closeFeatureRequestModal = () => {
  showFeatureRequestModal.value = false;
};

const onFeatureRequestSuccess = () => {
  showFeatureRequestModal.value = false;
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
      icon: "i-ph-user",
      class: "cursor-pointer",
      onSelect: () => router.push(`/profile/${user.value?.id}`),
    },
  ],
  [
    {
      label: "Sign Out",
      icon: "i-ph-sign-out",
      class: "cursor-pointer",
      onSelect: async () => await signOut(),
    },
  ],
]);
</script>
