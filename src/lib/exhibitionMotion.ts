import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function startMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const scope = gsap.context(() => {
    gsap.to(".intro-copy, .intro-foot", {
      opacity: 0,
      y: -38,
      ease: "none",
      scrollTrigger: {
        trigger: ".opening",
        start: "bottom 92%",
        end: "bottom 32%",
        scrub: true,
      },
    });
    const cards = gsap.utils.toArray<HTMLElement>(".work-card");
    cards.forEach((card, i) => {
      const face = card.querySelector(".work-face");
      if (!face) return;
      gsap.from(face, {
        rotationX: 8,
        y: 48,
        opacity: 0.35,
        transformOrigin: "center top",
        ease: "power1.out",
        scrollTrigger: {
          trigger: card,
          start: "top 99%",
          end: "top 67%",
          scrub: true,
        },
      });
      const next = cards[i + 1];
      if (next) {
        gsap.to(face, {
          scale: 0.955,
          ease: "none",
          scrollTrigger: {
            trigger: next,
            start: "top 66%",
            end: "top 16%",
            scrub: true,
          },
        });
      }
    });
    document.querySelectorAll(".split,.finale").forEach((group) => {
      gsap.from(group.children, {
        y: 28,
        opacity: 0.2,
        stagger: 0.08,
        ease: "power3.out",
        duration: 0.68,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: group, start: "top 94%", once: true },
      });
    });
  });

  // Let touch, keyboard, nested scroll areas and browser zoom use native scrolling.
  const lenis = new Lenis({
    lerp: 0.165,
    autoRaf: false,
    syncTouch: false,
    prevent: (node) =>
      node.tagName === "DIALOG" ||
      node.classList.contains("room") ||
      node.tagName === "TEXTAREA",
    virtualScroll: ({ deltaY, event }) => {
      if (event.ctrlKey || lenis.isStopped) return false;
      if (event.type !== "wheel") return true;
      // Drop any residual movement in the old direction before applying this wheel input.
      if ((lenis.targetScroll - lenis.actualScroll) * deltaY < 0) {
        lenis.scrollTo(lenis.actualScroll, { immediate: true });
      }
      // GSAP can tick synchronously when waking from sleep. Let Lenis
      // consume this event and set its new target before adding the ticker.
      queueMicrotask(wake);
      return true;
    },
  });
  let ticking = false;
  const tick = () => {
    lenis.raf(performance.now());
    if (lenis.isScrolling !== "smooth") {
      ticking = false;
      gsap.ticker.remove(tick);
    }
  };
  function wake() {
    if (ticking || lenis.isScrolling !== "smooth") return;
    ticking = true;
    lenis.time = performance.now();
    gsap.ticker.add(tick);
  }
  const syncLock = () => {
    if (
      document.hidden ||
      document.querySelector(".portfolio > [inert],dialog[open]")
    )
      lenis.stop();
    else lenis.start();
  };
  const observer = new MutationObserver(syncLock);
  observer.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open", "inert"],
  });
  syncLock();
  function follow(event: MouseEvent) {
    if (
      lenis.isStopped ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      event.button !== 0
    )
      return;
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>(
            'a[href="#intro"],a[href="#work"],a[href="#home"],a[href="#profile"],a[href="#toolkit"],a[href="#connect"]',
          )
        : null;
    if (!link) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    lenis.scrollTo(link.hash, {
      duration: 0.92,
      easing: gsap.parseEase("power3.out"),
    });
    wake();
  }
  function interrupt(event: KeyboardEvent) {
    if (
      lenis.isScrolling === "smooth" &&
      [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        " ",
        "Tab",
      ].includes(event.key)
    ) {
      lenis.scrollTo(lenis.actualScroll, { immediate: true });
    }
  }
  // Content height can change when a demo or an experience entry expands.
  const deck = document.querySelector(".deck");
  const cards = document.querySelectorAll<HTMLElement>(".work-card");
  function fitCards() {
    const margin =
      (document.querySelector(".site-nav")?.clientHeight ?? 0) + 96;
    const fits = Array.from(cards).map(
      (card) => card.offsetHeight + margin <= innerHeight,
    );
    cards.forEach((card, i) => card.toggleAttribute("data-fits", fits[i]));
    ScrollTrigger.refresh();
  }
  const layout = new ResizeObserver(fitCards);
  if (deck) layout.observe(deck);
  window.addEventListener("resize", fitCards);
  layout.observe(document.body);
  lenis.on("scroll", ScrollTrigger.update);
  document.addEventListener("click", follow);
  document.addEventListener("keydown", interrupt);
  document.addEventListener("visibilitychange", syncLock);
  return () => {
    document.removeEventListener("click", follow);
    document.removeEventListener("keydown", interrupt);
    document.removeEventListener("visibilitychange", syncLock);
    observer.disconnect();
    layout.disconnect();
    window.removeEventListener("resize", fitCards);
    cards.forEach((card) => card.removeAttribute("data-fits"));
    gsap.ticker.remove(tick);
    lenis.destroy();
    scope.revert();
  };
}
