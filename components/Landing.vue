<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import emblaCarouselVue from "embla-carousel-vue";
import Autoplay from "embla-carousel-autoplay";
import { useScenes } from "~/composables/useScenes";

const TWEEN_FACTOR_BASE = 0.2;
const { scenes, scenesLoading } = useScenes();

const getSceneImageUrl = (scene) => {
  return SCENE_IMAGE_BUCKET_BASE_URL + "/" + scene.scene_public_id + ".jpg";
};

// Carousel state
const [emblaRef, emblaApi] = emblaCarouselVue(
  {
    loop: true,
    dragFree: true,
  },
  [
    Autoplay({
      delay: 2500,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
      rootNode: (emblaRoot) => emblaRoot.parentElement,
    }),
  ]
);

// Tween effect state
const tweenFactor = ref(0);
const tweenNodes = ref([]);

// Set up tween nodes
const setTweenNodes = (api) => {
  tweenNodes.value = api.slideNodes().map((slideNode) => {
    return slideNode.querySelector(".embla__parallax__layer");
  });
};

// Set tween factor
const setTweenFactor = (api) => {
  tweenFactor.value = TWEEN_FACTOR_BASE * api.scrollSnapList().length;
};

// Tween parallax effect
const tweenParallax = (api, eventName) => {
  const engine = api.internalEngine();
  const scrollProgress = api.scrollProgress();
  const slidesInView = api.slidesInView();
  const isScrollEvent = eventName === "scroll";

  api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
    let diffToTarget = scrollSnap - scrollProgress;
    const slidesInSnap = engine.slideRegistry[snapIndex];

    slidesInSnap.forEach((slideIndex) => {
      if (isScrollEvent && !slidesInView.includes(slideIndex)) return;

      if (engine.options.loop) {
        engine.slideLooper.loopPoints.forEach((loopItem) => {
          const target = loopItem.target();

          if (slideIndex === loopItem.index && target !== 0) {
            const sign = Math.sign(target);

            if (sign === -1) {
              diffToTarget = scrollSnap - (1 + scrollProgress);
            }
            if (sign === 1) {
              diffToTarget = scrollSnap + (1 - scrollProgress);
            }
          }
        });
      }

      const translate = diffToTarget * (-1 * tweenFactor.value) * 100;
      const tweenNode = tweenNodes.value[slideIndex];
      if (tweenNode) {
        tweenNode.style.transform = `translateX(${translate}%)`;
      }
    });
  });
};

// Initialize carousel
onMounted(() => {
  if (emblaApi.value) {
    setTweenNodes(emblaApi.value);
    setTweenFactor(emblaApi.value);
    tweenParallax(emblaApi.value);

    emblaApi.value.on("reInit", setTweenNodes);
    emblaApi.value.on("reInit", setTweenFactor);
    emblaApi.value.on("reInit", tweenParallax);
    emblaApi.value.on("scroll", tweenParallax);
    emblaApi.value.on("slideFocus", tweenParallax);
  }
});

// watch(emblaApi, (newValue) => {
//   if (!newValue) return;

//   setTweenNodes(newValue);
//   setTweenFactor(newValue);
//   tweenParallax(newValue);

//   newValue
//     .on("reInit", setTweenNodes)
//     .on("reInit", setTweenFactor)
//     .on("reInit", tweenParallax)
//     .on("scroll", tweenParallax)
//     .on("slideFocus", tweenParallax);
// });

// Add this after the carousel initialization
watch(
  scenes,
  (newScenes) => {
    if (newScenes?.length > 0 && emblaApi.value) {
      console.log("reInit");
      emblaApi.value.reInit();
    }
  },
  { immediate: true }
);

// Cleanup
onUnmounted(() => {
  if (!emblaApi.value) return;
  emblaApi.value.off("reInit", setTweenNodes);
  emblaApi.value.off("reInit", setTweenFactor);
  emblaApi.value.off("reInit", tweenParallax);
  emblaApi.value.off("scroll", tweenParallax);
  emblaApi.value.off("slideFocus", tweenParallax);
});
</script>

<template>
  <div class="flex flex-col items-center">
    <!-- Carousel Section -->
    <div class="carousel-section w-full lg:w-[80%]">
      <div
        v-if="scenesLoading"
        class="mx-auto aspect-video w-[85%] bg-stone-200 animate-pulse rounded-2xl lg:rounded-4xl"
      />
      <div class="embla">
        <div class="embla__viewport" ref="emblaRef">
          <div class="embla__container">
            <div
              v-for="scene in scenes"
              :key="scene.scene_id"
              class="embla__slide"
            >
              <div class="embla__parallax rounded-2xl lg:rounded-4xl">
                <div class="embla__parallax__layer">
                  <div class="slide-content">
                    <img
                      :src="getSceneImageUrl(scene)"
                      :alt="scene.title"
                      class="slide-image embla__parallax__img"
                    />
                    <div
                      class="slide-overlay absolute bottom-0 left-0 right-0 px-4 py-2 lg:px-8 lg:py-4 text-stone-200 z-1"
                    >
                      <h3 class="slide-title text-xl lg:text-3xl font-medium">
                        {{ scene.title }}
                      </h3>
                      <p class="slide-movie text-md lg:text-xl opacity-90">
                        {{ scene.movie_title }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Section -->
    <div
      class="flex flex-col items-center mt-8 lg:mt-12 mb-16 gap-4 max-w-[90%] lg:max-w-[80%] mx-auto"
    >
      <h1 class="text-2xl max-sm:mx-6 lg:text-3xl">
        Your search for the most iconic scenes in cinema ends here
      </h1>

      <UButton variant="solid" to="/featured" class="mt-2">
        Go to Featured Scenes</UButton
      >

      <div
        class="flex flex-col gap-2 mt-8 lg:mt-12 items-center lg:w-1/2 mx-auto"
      >
        <h3 class="text-2xl font-medium">Here's how this works</h3>

        <div class="flex flex-col gap-16 w-full mt-4">
          <div v-for="text in productShotTexts" :key="text.id">
            <div
              class="flex flex-col items-center gap-8 p-4 lg:p-8 bg-stone-50 rounded-lg lg:rounded-2xl shadow-xs border-1 border-stone-200"
            >
              <div
                class="w-full lg:w-[80%] rounded-lg lg:rounded-2xl border-1 border-stone-200"
              >
                <img
                  :src="`${PRODUCT_SHOTS_BUCKET_BASE_URL}/product-shot-${text.id}.jpg`"
                  class="rounded-lg lg:rounded-2xl"
                />
              </div>
              <div class="flex flex-col gap-1 items-center">
                <span class="text-2xl text-stone-800">{{ text.title }}</span>
                <span class="text-stone-500">
                  {{ text.description }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="relative rounded-2xl overflow-hidden lg:w-2/3 mt-8">
        <img
          :src="`${PRODUCT_SHOTS_BUCKET_BASE_URL}/product-shot-5.jpg`"
          alt="Landing page bottom image"
          class="w-full h-full object-cover"
        />
        <div
          class="flex justify-center absolute bottom-[1rem] w-full flex-col gap-2 items-center mt-16"
        >
          <span
            class="text-lg text-white lg:backdrop-blur-xs font-medium rounded-full px-2 py-1"
            >Ready to get started?</span
          >
          <div class="flex flex-col lg:flex-row gap-2 lg:gap-4">
            <NuxtLink
              to="/featured"
              class="text-sm text-white border-1 border-white rounded-full px-4 py-1 lg:backdrop-blur-sm"
            >
              Go to Featured Scenes
            </NuxtLink>
            <NuxtLink
              to="/community"
              class="text-sm text-white border-1 border-white rounded-full px-4 py-1 lg:backdrop-blur-sm"
            >
              Explore the Community
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Carousel Styles */
.carousel-section {
  margin: auto;
  --slide-spacing: 1rem;
  --slide-size: 85%;
}

@media (max-width: 640px) {
  .carousel-section {
    --slide-size: 90%;
    --slide-spacing: 0.5rem;
  }
}

.embla {
  overflow: hidden;
}

.embla__viewport {
  overflow: hidden;
}

.embla__container {
  display: flex;
  touch-action: pan-y pinch-zoom;
}

.embla__slide {
  transform: translate3d(0, 0, 0);
  flex: 0 0 var(--slide-size);
  min-width: 0;
  padding-left: var(--slide-spacing);
}

@media (max-width: 640px) {
  .embla__slide {
    padding-left: 0.25rem;
    padding-right: 0.25rem;
  }
}

.embla__parallax {
  height: 100%;
  overflow: hidden;
}

.embla__parallax__layer {
  position: relative;
  height: 100%;
  width: 100%;
  display: flex;
  justify-content: center;
}

.slide-content {
  width: 100%;
  height: 100%;
  position: relative;
}

.slide-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slide-overlay {
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
}

.slide-title {
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.slide-movie {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: var(--slide-height);
  background-color: #f5f5f5;
  border-radius: 12px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.no-scenes {
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--slide-height);
  background-color: #f5f5f5;
  border-radius: 12px;
  color: #666;
  font-size: 1.2rem;
}

/* Main Content Styles */
.main-content {
  text-align: center;
  max-width: 800px;
  padding: 2rem;
}

.main-title {
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #2c3e50;
}

.subtitle {
  font-size: 1.25rem;
  color: #666;
  margin-bottom: 3rem;
}

.cta-buttons {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
}

.cta-button {
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.cta-button.primary {
  background-color: #4caf50;
  color: white;
}

.cta-button.secondary {
  background-color: #2196f3;
  color: white;
}

@media (max-width: 768px) {
  .carousel-section {
    --slide-height: 15rem;
  }

  .main-title {
    font-size: 2.5rem;
  }

  .slide-title {
    font-size: 1.4rem;
  }

  .slide-movie {
    font-size: 1rem;
  }

  .cta-buttons {
    flex-direction: column;
  }

  .cta-button {
    width: 100%;
  }
}
</style>
