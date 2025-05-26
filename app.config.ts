export default defineAppConfig({
  ui: {
    colors: {
      primary: "stone",
      neutral: "stone",
    },
    button: {
      slots: {
        base: "rounded-full",
      },
      variants: {
        size: {
          md: {
            base: "px-4",
          },
        },
      },
      compoundVariants: [
        {
          color: "primary",
          variant: "outline",
          class:
            "ring-0 border-[2px] cursor-pointer border-stone-200 text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800",
        },
      ],
    },
    textarea: {
      slots: {
        base: "border-[1.4px] border-stone-200 focus:outline-none",
      },
    },
    card: {
      slots: {
        root: "border-[1.4px] border-stone-200 dark:border-stone-700 dark:border-2 rounded-lg",
        body: "sm:p-4 flex flex-col flex-1",
      },
    },
  },
});
