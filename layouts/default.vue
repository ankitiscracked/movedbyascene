<template>
  <UApp>
    <div class="flex flex-col min-h-screen bg-white dark:bg-stone-900">
      <div class="flex-1 h-full">
        <header class="flex flex-col items-center">
          <div
            class="flex items-center justify-between py-2 w-full px-4 lg:w-[80%] lg:mx-auto lg:px-0"
          >
            <NuxtLink
              to="/"
              class="flex items-center text-lg font-bold text-stone-800 dark:text-stone-100 lg:mr-8 lg:text-xl"
            >
              <UIcon
                name="i-ph-film-slate"
                class="mr-2 text-xl text-stone-700 dark:text-stone-300 lg:text-2xl"
              />
              <span class="hidden sm:inline">Moved By A Scene</span>
              <span class="sm:hidden">MBAS</span>
            </NuxtLink>
            <div class="flex items-center gap-2">
              <DarkModeToggle />
              <template v-if="user">
                <UDropdownMenu :items="userMenuItems">
                  <UButton
                    variant="ghost"
                    color="neutral"
                    class="flex items-center gap-2 py-2 cursor-pointer"
                  >
                    <UAvatar
                      :src="
                        appUser?.avatar_url || user?.user_metadata?.avatar_url
                      "
                      :alt="appUser?.full_name || user?.email"
                      size="sm"
                    />
                    <span class="hidden sm:inline">{{
                      appUser?.full_name || user?.email
                    }}</span>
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
                  class="text-sm text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 lg:text-base"
                  size="sm"
                >
                  Sign In
                </UButton>
                <UButton
                  color="neutral"
                  @click="openAuthModal('signup')"
                  class="ml-2 text-sm text-white bg-stone-800 dark:bg-stone-700 hover:bg-stone-700 dark:hover:bg-stone-600 lg:text-base"
                  size="sm"
                >
                  Sign Up
                </UButton>
              </template>
            </div>
          </div>
          <!-- Desktop Navigation -->
          <div class="lg:flex lg:items-center">
            <nav class="flex items-center space-x-6">
              <UButton
                variant="outline"
                class="border-none text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-300"
                :class="{
                  'font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200':
                    activeTab === '/',
                }"
                @click="navigateTo('/')"
              >
                Scene of the day
              </UButton>
              <UButton
                variant="outline"
                class="border-none text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                :class="{
                  'font-bold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200':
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
          class="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:font-normal"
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

// Auth modal state
const showAuthModal = ref(false);
const authModalMode = ref("login");

// Feature request modal state
const showFeatureRequestModal = ref(false);

// Active tab tracking
const route = useRoute();
const activeTab = ref("");

// Mobile Navigation State
const selectedTab = ref("/");

// Navigation Options
const navigationOptions = [
  { label: "Scene of the day", value: "/" },
  { label: "Film Elements", value: "/elements" },
];

// Navigation Handler
const handleTabChange = (value: string) => {
  router.push(value);
};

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
