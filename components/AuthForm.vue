<template>
  <div class="flex flex-col items-center justify-center">
    <div
      class="flex flex-col items-start xl:w-1/3 2xl:w-2/5 p-6 mx-auto bg-white rounded-lg"
    >
      <h3 class="mb-4 text-lg font-semibold text-center">
        {{ isLogin ? "Sign In" : "Sign Up" }}
      </h3>

      <form @submit.prevent="handleAuth" class="w-full space-y-5">
        <UFormField label="Your full name" v-if="!isLogin">
          <UInput
            v-model="authForm.fullName"
            type="text"
            class="w-full"
            placeholder="Optional"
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
            class="text-stone-700"
          >
            {{ isLogin ? "Need an account?" : "Already have an account?" }}
          </UButton>
          <UButton
            type="submit"
            :loading="loading"
            class="text-white bg-stone-800 hover:bg-stone-700"
          >
            {{ isLogin ? "Sign In" : "Sign Up" }}
          </UButton>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const { signIn, signUp, fetchUserProfile } = useAuth();
const emit = defineEmits(["close", "success"]);

// Props with defaults
const props = defineProps({
  initialMode: {
    type: String,
    default: "login", // 'login' or 'signup'
  },
});

// Auth state
const isLogin = ref(props.initialMode === "login");
const loading = ref(false);
const errorMessage = ref("");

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
      // Fetch user profile after successful login
      await fetchUserProfile();
    } else {
      await signUp(
        authForm.value.email,
        authForm.value.password,
        authForm.value.fullName
      );

      // Show success message after signup
      errorMessage.value = "Account created! You can now sign in.";
      isLogin.value = true;
      authForm.value = { fullName: "", email: "", password: "" };
      return;
    }

    // Reset form after successful authentication
    authForm.value = { fullName: "", email: "", password: "" };

    // Emit success
    emit("success");
    emit("close");
  } catch (error: any) {
    console.error("Authentication error:", error);
    errorMessage.value = error.message || "Authentication failed";
  } finally {
    loading.value = false;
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
