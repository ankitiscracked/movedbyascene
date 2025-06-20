import { ref, watch, onMounted, nextTick } from "vue";
import { useRoute } from "vue-router";

export function useElementHighlight(isLoading: () => boolean) {
  const route = useRoute();
  const isHighlighting = ref(false);

  // Function to remove highlight from all elements
  const removeExistingHighlights = () => {
    document.querySelectorAll('[data-highlighted="true"]').forEach((el) => {
      if (el instanceof HTMLElement) {
        el.style.animation = "";
        el.style.backgroundColor = "";
        el.style.boxShadow = "";
        el.style.position = "";
        el.style.zIndex = "";
        el.removeAttribute("data-highlighted");
        // Remove gradient border if it exists
        const borderElement = el.querySelector("[data-highlight-border]");
        if (borderElement && borderElement.parentNode === el) {
          el.removeChild(borderElement);
        }
      }
    });
  };

  // Function to create and append gradient border
  const createGradientBorder = (element: HTMLElement) => {
    const borderElement = document.createElement("div");
    borderElement.setAttribute("data-highlight-border", "true");
    borderElement.style.position = "absolute";
    borderElement.style.inset = "0";
    borderElement.style.borderRadius = "0.5rem";
    borderElement.style.padding = "2px";
    borderElement.style.background =
      "linear-gradient(45deg, rgba(255, 192, 203, 0.5), rgba(255, 182, 193, 0.5))";
    borderElement.style.pointerEvents = "none";
    borderElement.style.zIndex = "1";
    borderElement.style.mask =
      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)";
    borderElement.style.webkitMask =
      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)";
    borderElement.style.webkitMaskComposite = "xor";
    borderElement.style.maskComposite = "exclude";
    element.appendChild(borderElement);
    return borderElement;
  };

  // Function to apply highlight to an element
  const highlightElement = (element: HTMLElement) => {
    if (isHighlighting.value) return;
    isHighlighting.value = true;

    // Remove any existing highlights
    removeExistingHighlights();

    // Apply highlight styles
    element.style.animation = "none"; // Reset any existing animation
    element.style.backgroundColor = "oklch(98.7% 0.022 95.277)";
    // element.style.boxShadow = "0 0 0 4px rgba(255, 192, 203, 0.2)";
    element.style.position = "relative";
    element.style.zIndex = "10";
    element.setAttribute("data-highlighted", "true");

    // Add gradient border
    // const borderElement = createGradientBorder(element);

    // Remove highlight after animation
    setTimeout(() => {
      element.style.animation = "";
      element.style.backgroundColor = "";
      element.style.boxShadow = "";
      element.style.position = "";
      element.style.zIndex = "";
      element.removeAttribute("data-highlighted");
      isHighlighting.value = false;
    }, 2000);
  };

  // Function to scroll to and highlight an element
  const scrollAndHighlightElement = async (elementId: string) => {
    console.log("Attempting to scroll to element:", elementId);

    await nextTick();
    const element = document.getElementById(elementId);
    console.log("Element found:", !!element, element);

    if (element instanceof HTMLElement) {
      // First scroll the element into view
      element.scrollIntoView({ behavior: "smooth", block: "center" });

      // Wait for scroll to complete before highlighting
      setTimeout(() => {
        console.log("Adding highlight after scroll");
        highlightElement(element);
      }, 500);
    } else {
      console.log(
        "Element not found in DOM. Available IDs:",
        Array.from(document.querySelectorAll("[id]")).map((el) => el.id)
      );
    }
  };

  // Watch for hash changes
  watch(
    () => route.hash,
    (hash) => {
      if (hash && !isLoading()) {
        const elementId = hash.substring(1);
        scrollAndHighlightElement(elementId);
      }
    },
    { immediate: true }
  );

  // Handle initial hash on mount
  onMounted(() => {
    if (route.hash) {
      const checkForElement = setInterval(() => {
        const element = document.getElementById(route.hash.substring(1));
        if (element instanceof HTMLElement && !isLoading()) {
          clearInterval(checkForElement);
          console.log("Found element on mount, scrolling to it");
          scrollAndHighlightElement(route.hash.substring(1));
        }
      }, 100);

      // Clear interval after 5 seconds
      setTimeout(() => clearInterval(checkForElement), 5000);
    }
  });

  return {
    scrollAndHighlightElement,
    isHighlighting,
  };
}
