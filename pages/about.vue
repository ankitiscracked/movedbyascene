<template>
  <main
    class="xl:w-[50%] mx-auto flex flex-col gap-8 items-start xl:mt-16 xl:mb-8 max-sm:p-8"
  >
    <section>
      <p>
        There are moments in cinema that change you forever. A single scene that
        stops time or reminds you why you fell in love with movies in the first
        place.
      </p>
      <p class="mt-4">
        Behind every unforgettable moment lives an entire village of artists:
        the cinematographer who found that perfect angle, the editor who knew
        exactly when to cut, the sound designer who made silence speak. These
        scenes are crafted with intention, built from countless invisible
        decisions.
      </p>
    </section>

    <section>
      <p>
        <span class="font-semibold">Moved By A Scene</span>
        is a sanctuary for the scenes that haunt us—the iconic and the
        overlooked, the quiet moments that hold entire stories together. This is
        where we slow down to honor not just what moved us, but how and why it
        worked.
      </p>
      <p class="mt-4">
        We love platforms like Letterboxd, but we're hungry for something
        deeper. In an era where 30-second clips masquerade as film criticism,
        cinema deserves more than hot takes and star ratings. This is about
        giving credit to the end credits that scroll past while audiences rush
        toward the exits.
      </p>
    </section>

    <section>
      <p>
        Cinema is under siege by shortened attention spans. Simply buying
        tickets isn't enough. We need voices that refuse to let filmmaking be
        reduced to trending clips. Moved By A Scene is our rebellion against
        forgetting. Against rushing. Against letting the spirit of cinema fade.
      </p>
      <p class="mt-4">
        Join us in slowing down. In remembering that great scenes aren't
        accidents—they're love letters written in light and shadow. Because the
        best scenes don't just move us. They move through us, becoming part of
        who we are.
      </p>
    </section>
  </main>
</template>

<style scoped>
@media (prefers-color-scheme: dark) {
  main {
    background-color: #1c1917;
    color: #d1d5db;
  }
}

section p {
  font-weight: 400;
  font-size: var(--text-xl);
  line-height: 1.5;
  color: var(--text-stone-900);
}

@media (max-width: 640px) {
  section p {
    font-size: var(--text-md);
  }
}

@media (prefers-color-scheme: dark) {
  section p {
    color: #d1d5db;
  }
}
</style>
