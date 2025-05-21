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
        variant: {
          outline: "",
        },
      },
      compoundVariants: [
        {
          color: "primary",
          variant: "outline",
          class:
            "ring-0 border-[2px] cursor-pointer border-stone-200 text-stone-700 hover:bg-stone-100",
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
        root: "border-[1.4px] border-stone-200",
        body: "sm:p-4 flex flex-col flex-1",
      },
    },
  },
});
