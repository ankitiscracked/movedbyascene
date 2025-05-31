<script setup>
import dayjs from "dayjs";
onMounted(async () => {
  // Get current date in YYYY-MM-DD format
  const today = dayjs().format("YYYY-MM-DD");
  navigateTo(`/scenes/${today}`);
});
</script>
