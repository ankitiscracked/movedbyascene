<template>
  <div
    class="flex flex-col items-start pb-6 bg-white rounded-lg dark:bg-stone-900 max-sm:px-4 xl:mx-auto xl:w-1/4"
  >
    <template v-if="emailConfirmationPending">
      <div
        class="flex flex-col items-center justify-center h-full p-6 mt-4 mb-8"
      >
        <UIcon
          name="i-ph-coffee"
          class="w-16 h-16 mb-4 text-stone-500 dark:text-stone-400"
        />
        <p class="text-lg text-center text-stone-700 dark:text-stone-400">
          Head over to your inbox, click the confirmation link, and hop right
          back in!
        </p>
        <UButton
          @click="$emit('close')"
          class="mt-4 text-white cursor-pointer bg-stone-700 hover:bg-stone-600 dark:bg-stone-700"
        >
          Close
        </UButton>
      </div>
    </template>

    <template v-else>
      <h3 class="mb-4 text-lg font-semibold text-center">
        {{ isLogin ? "Sign In" : "Sign Up" }}
      </h3>

      <form @submit.prevent="handleAuth" class="w-full space-y-5">
        <UFormField label="Your full name" v-if="!isLogin" required>
          <UInput
            v-model="authForm.fullName"
            type="text"
            class="w-full"
            required
          />
        </UFormField>
        <UFormField label="Email" required>
          <UInput
            v-model="authForm.email"
            type="email"
            required
            class="w-full"
          />
        </UFormField>
        <UFormField label="Password" required>
          <UInput
            v-model="authForm.password"
            type="password"
            required
            class="w-full"
          />
        </UFormField>

        <p v-if="errorMessage" class="text-sm text-red-500">
          {{ errorMessage }}
        </p>

        <div class="flex items-center justify-between pt-2">
          <UButton
            variant="ghost"
            @click="isLogin = !isLogin"
            class="cursor-pointer text-stone-700 dark:text-stone-300"
          >
            {{ isLogin ? "Need an account?" : "Already have an account?" }}
          </UButton>
          <UButton
            :disabled="
              loading ||
              !authForm.email.trim() ||
              !authForm.password.trim() ||
              (!isLogin && !authForm.fullName.trim())
            "
            type="submit"
            class="text-white cursor-pointer bg-stone-800 hover:bg-stone-700 dark:bg-stone-700 dark:hover:bg-stone-600"
          >
            <PulsatingDot v-if="loading" />
            {{ isLogin ? "Sign In" : "Sign Up" }}
          </UButton>
        </div>

        <div class="relative pt-4">
          <div class="absolute inset-0 flex items-center">
            <div
              class="w-full border-t border-stone-300 dark:border-stone-600"
            ></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span
              class="px-2 bg-white text-stone-500 dark:bg-stone-900 dark:text-stone-400"
            >
              or
            </span>
          </div>
        </div>

        <div class="flex justify-center">
          <UButton
            @click="handleGoogleAuth"
            :disabled="loadingGoogleAuth"
            variant="outline"
            class="mb-2 border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <UIcon name="i-simple-icons-google" class="w-4 h-4 mr-2" />
            Continue with Google
            <PulsatingDot v-if="loadingGoogleAuth" />
          </UButton>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
const { signIn, signUp, signInWithGoogle } = useAuth();
const emit = defineEmits(["close", "success"]);

// Props with defaults
const props = defineProps({
  initialMode: {
    type: String,
    default: "login", // 'login' or 'signup'
  },
  onAuthSuccess: {
    type: Function,
    default: () => {},
  },
});

// Auth state
const isLogin = ref(props.initialMode === "login");
const loading = ref(false);
const loadingGoogleAuth = ref(false);
const errorMessage = ref("");
const emailConfirmationPending = ref(false);

// Auth form
const authForm = ref({
  fullName: "",
  email: "",
  password: "",
});

// Handle authentication
const handleAuth = async () => {
  try {
    loading.value = true;
    errorMessage.value = "";

    if (isLogin.value) {
      await signIn(authForm.value.email, authForm.value.password);
    } else {
      await signUp(
        authForm.value.email,
        authForm.value.password,
        authForm.value.fullName
      );

      emailConfirmationPending.value = true;
      authForm.value = { fullName: "", email: "", password: "" };
      return;
    }

    // Reset form after successful authentication
    authForm.value = { fullName: "", email: "", password: "" };
    props.onAuthSuccess();
  } catch (error: any) {
    console.error("Authentication error:", error);
    errorMessage.value = error.message || "Authentication failed";
  } finally {
    loading.value = false;
  }
};

// Handle Google authentication
const handleGoogleAuth = async () => {
  try {
    loadingGoogleAuth.value = true;
    errorMessage.value = "";
    await signInWithGoogle();
  } catch (error: any) {
    console.error("Google authentication error:", error);
    errorMessage.value = error.message || "Google authentication failed";
    loadingGoogleAuth.value = false;
  }
};

// Set initial mode when prop changes
watch(
  () => props.initialMode,
  (newMode) => {
    isLogin.value = newMode === "login";
  }
);
</script>
