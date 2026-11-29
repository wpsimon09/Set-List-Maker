<script lang="ts">
  import pentagram from "#lib/assets/pentagram.svg";
  import type { PageProps } from "./$types";

  let { form }: PageProps = $props();

  // Seeded PRNG so server and client render identical markup (no hydration mismatch).
  function rng(seed: number) {
    return () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  const r = rng(666);
  const between = (min: number, max: number) => min + r() * (max - min);

  const embers = Array.from({ length: 45 }, () => ({
    left: between(0, 100),
    size: between(2, 5),
    duration: between(5, 12),
    delay: -between(0, 12),
    drift: between(-80, 80),
  }));
</script>

<svelte:head>
  <title>Set List Maker · Enter password</title>
</svelte:head>

<main
  class="hell relative min-h-dvh flex items-center justify-center p-4 overflow-hidden"
>
  <div class="embers" aria-hidden="true">
    {#each embers as e, i (i)}
      <span
        class="ember"
        style:left="{e.left}%"
        style:width="{e.size}px"
        style:height="{e.size}px"
        style:animation-duration="{e.duration}s"
        style:animation-delay="{e.delay}s"
        style:--drift="{e.drift}px"
      ></span>
    {/each}
  </div>

  <form
    method="POST"
    action="?/login"
    class="relative z-10 w-[min(24rem,100%)] flex flex-col gap-4 p-5 rounded-2xl bg-zinc-950/85 text-white border border-red-500/30 backdrop-blur-sm"
  >
    <div class="flex items-center gap-2">
      <img alt="" src={pentagram} class="sigil w-6 h-6" />
      <h1 class="text-xl font-semibold tracking-wide">Hellbvnd`s set list</h1>
    </div>

    <label class="flex flex-col gap-1">
      <span class="text-sm text-red-200/60">Password</span>
      <!-- svelte-ignore a11y_autofocus -->
      <input
        type="password"
        name="password"
        required
        autofocus
        autocomplete="current-password"
        aria-invalid={form?.incorrect ? "true" : undefined}
        class="h-10 px-3 bg-black/70 text-white rounded-xl border border-red-900/60 focus:border-red-500 focus:ring-red-500"
      />
    </label>

    {#if form?.incorrect}
      <p role="alert" class="text-sm text-red-400">
        Wrong password. Try again.
      </p>
    {/if}

    <button
      type="submit"
      class="h-10 px-4 bg-red-800 border border-transparent hover:border-orange-300 hover:bg-red-700 duration-100 rounded-xl font-semibold"
    >
      Enter
    </button>
  </form>
</main>

<style>
  .hell {
    background: radial-gradient(
        ellipse 120% 60% at 50% 110%,
        #7f1d1d 0%,
        transparent 70%
      ),
      radial-gradient(ellipse at 50% 0%, #1a0505 0%, #050000 70%);
    background-color: #050000;
  }

  /* ---------- Embers ---------- */
  .embers {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .ember {
    position: absolute;
    bottom: -10px;
    border-radius: 50%;
    background: #fdba74;
    box-shadow:
      0 0 6px 2px #f97316,
      0 0 12px 4px rgba(220, 38, 38, 0.6);
    animation: rise linear infinite;
  }

  @keyframes rise {
    0% {
      transform: translate(0, 0) scale(1);
      opacity: 0;
    }
    10% {
      opacity: 1;
    }
    50% {
      transform: translate(calc(var(--drift) * -0.5), -50vh) scale(0.8);
    }
    100% {
      transform: translate(var(--drift), -105vh) scale(0.3);
      opacity: 0;
    }
  }

  .sigil {
    filter: drop-shadow(0 0 4px #ef4444) drop-shadow(0 0 10px #b91c1c);
  }

  @media (prefers-reduced-motion: reduce) {
    .ember {
      display: none;
    }
  }
</style>
