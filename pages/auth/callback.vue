<template>
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <UIcon name="i-ph-spinner" class="w-8 h-8 animate-spin mx-auto mb-4" />
      <p>Completing sign in...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { $supabase } = useNuxtApp();
const router = useRouter();

onMounted(async () => {
  try {
    const { data, error } = await $supabase.auth.getSession();
    
    if (error) {
      console.error('Auth callback error:', error);
      router.push('/?error=auth_failed');
      return;
    }

    if (data.session) {
      // Redirect to home page on successful auth
      router.push('/');
    } else {
      router.push('/?error=no_session');
    }
  } catch (err) {
    console.error('Unexpected error in auth callback:', err);
    router.push('/?error=unexpected');
  }
});
</script>