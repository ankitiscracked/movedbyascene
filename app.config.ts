export default defineAppConfig({
  ui: {
    colors: {
      primary: "stone",
      neutral: "stone",
    },
    button: {
      slots: {
        base: "rounded-full cursor-pointer",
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
            "ring-0 border-[2px] border-stone-200 text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800",
        },
        {
          color: "primary",
          variant: "solid",
          class:
            "text-white dark:bg-stone-700 hover:bg-stone-700 dark:hover:bg-stone-600 lg:px-4",
        },
        {
          color: "primary",
          variant: "ghost",
          class:
            "text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100",
        },
      ],
    },
    textarea: {
      slots: {
        base: "border-[1.5px] border-stone-200 focus:outline-none",
      },
      compoundVariants: [
        {
          color: "primary",
          variant: "outline",
          class: "focus-visible:ring-0 ring-0",
        },
      ],
    },
    card: {
      slots: {
        root: "border-[1.4px] border-stone-200 dark:border-stone-700 dark:border-2 rounded-lg",
        body: "sm:p-4 flex flex-col flex-1",
      },
    },
  },
});
