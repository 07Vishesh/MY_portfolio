// Mobile uses a projected ring on a small 2D surface. It needs neither
// floating-point render targets nor a second scroll or animation loop.
const tau = Math.PI * 2;
// Pack the color using the device's native byte order. The alpha channel
// starts empty and accumulates the light of each particle in the frame.
const transparentPearl = new Uint32Array(
  new Uint8Array([244, 240, 255, 0]).buffer,
)[0];
function ease(t: number) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

export function mountCanvasCloud(
  holder: HTMLElement,
  frame: HTMLCanvasElement,
  opening: HTMLElement,
  schedule: () => void,
) {
  const film = frame.parentElement!;
  const canvas = document.createElement("canvas");
  const surface = canvas.getContext("2d");
  const sample = document.createElement("canvas");
  sample.width = 128;
  sample.height = 72;
  const brush = sample.getContext("2d", { willReadFrequently: true });
  if (!surface || !brush) return;
  const ctx = surface;
  const count = 12000;
  const points = Array.from({ length: count }, () => {
    const a = Math.random() * tau,
      b = Math.random() * tau;
    const tube = 0.145 + 0.024 * Math.sin(3 * a);
    const radius = 0.34 + tube * Math.cos(b) + 0.037 * Math.sin(2 * a);
    const x = radius * Math.cos(a);
    const y =
      radius * Math.sin(a) * 0.64 +
      tube * Math.sin(b) * 0.77 +
      0.026 * Math.cos(3 * a);
    const u = (Math.random() - 0.5) * 0.96;
    const v = (Math.random() - 0.5) * 0.86;
    const index = (Math.floor(36 + v * 72) * 128 + Math.floor(64 + u * 72)) * 4;
    return {
      x,
      y,
      u,
      v,
      index,
      delay: Math.random() * 0.22,
      light: Math.random() ** 3,
    };
  });
  // Cache the projected ring during finger movement. Only scrolling or a
  // resize changes the rest positions, not the displacement from touch.
  const homeX = new Float32Array(count),
    homeY = new Float32Array(count);
  const dx = new Float32Array(count),
    dy = new Float32Array(count);
  const energy = new Float32Array(count);
  canvas.dataset.points = String(count);
  holder.append(canvas);
  let diameter = 0,
    filmHeight = 0,
    lastBlend = -1,
    lastFrame = 0;
  let colors: Uint8ClampedArray | undefined;
  let centerX = 0,
    centerY = 0,
    scale = 1;
  let raster: ImageData;
  let pixels32: Uint32Array;
  let finger: number | undefined;
  let x = 0,
    y = 0,
    previousX = 0,
    previousY = 0;
  let lastInput = -Infinity,
    lastDraw = 0;
  let moving = false;

  // Passive touch events keep arriving during native vertical scrolling, even
  // when the browser cancels the corresponding pointer events.
  function touch(event: TouchEvent) {
    if (event.touches.length !== 1 || event.type === "touchcancel") {
      release();
      return;
    }
    const contact = event.touches[0];
    if (event.type === "touchstart") {
      if (
        lastBlend < 0.15 ||
        document.querySelector("dialog[open], .portfolio > [inert]")
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("button, a, input, textarea")
      )
        return;
      finger = contact.identifier;
      previousX = contact.clientX - centerX;
      previousY = contact.clientY - centerY;
    }
    if (contact.identifier !== finger) return;
    x = contact.clientX - centerX;
    y = contact.clientY - centerY;
    lastInput = performance.now();
    moving = true;
    schedule();
  }

  function release() {
    if (finger === undefined) return;
    finger = undefined;
    lastInput = performance.now();
    moving = true;
    schedule();
  }

  const events = [
    "touchstart",
    "touchmove",
    "touchend",
    "touchcancel",
  ] as const;
  for (const type of events)
    window.addEventListener(type, touch, { passive: true });
  window.addEventListener("blur", release);

  function resize() {
    const rect = film.getBoundingClientRect(),
      gap = opening.getBoundingClientRect();
    filmHeight = Math.max(rect.height, (rect.width * 9) / 16);
    diameter = Math.min(filmHeight * 0.66, gap.width * 0.91, gap.height * 0.86);
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
    const side = Math.ceil(Math.max(filmHeight * 1.1, diameter * 1.35));
    canvas.width = canvas.height = Math.min(
      576,
      Math.ceil(side * Math.min(devicePixelRatio, 1.75)),
    );
    Object.assign(canvas.style, {
      position: "absolute",
      width: side + "px",
      height: side + "px",
      left: centerX - side / 2 + "px",
      top: centerY - side / 2 + "px",
    });
    film.style.setProperty("--glass-radius", filmHeight * 0.464 + "px");
    scale = canvas.width / side;
    // Rasterize into one reusable buffer instead of issuing 12,000 separate
    // draw calls on every touch frame. Only alpha changes between frames.
    raster = ctx.createImageData(canvas.width, canvas.height);
    pixels32 = new Uint32Array(raster.data.buffer);
    lastBlend = -1;
    schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(film);
  observer.observe(opening);
  observer.observe(holder);
  resize();
  function update(
    now: number,
    blend: number,
    frameNumber: number,
    paint: (context: CanvasRenderingContext2D) => void,
  ) {
    const changed = blend > 0 && blend < 0.94 && frameNumber !== lastFrame;
    const project = blend !== lastBlend || changed;
    if (!project && !moving) return;
    if (blend !== lastBlend) {
      lastBlend = blend;
      if (blend) {
        film.style.setProperty("--dissolve", String(blend));
        holder.setAttribute("data-ready", "");
      } else {
        holder.removeAttribute("data-ready");
        film.style.removeProperty("--dissolve");
      }
    }
    if (!blend) {
      finger = undefined;
      moving = false;
      dx.fill(0);
      dy.fill(0);
      return;
    }
    if (changed) {
      paint(brush!);
      colors = brush!.getImageData(0, 0, 128, 72).data;
      lastFrame = frameNumber;
    }
    const turn = -1.18 + blend * 0.36,
      cos = Math.cos(turn),
      sin = Math.sin(turn);
    const fade = ease(blend / 0.38);
    const dt = Math.min(40, Math.max(1, now - lastDraw));
    lastDraw = now;
    const pressed = finger !== undefined;
    const radius = Math.max(52, diameter * 0.26);
    const vx = x - previousX,
      vy = y - previousY;
    const lengthSq = vx * vx + vy * vy;
    const length = Math.sqrt(lengthSq);
    const curl = 0.35 + Math.min(1, length / (dt * 0.8)) * 0.8;
    const carry = Math.min(1, radius / Math.max(1, length));
    const decay = Math.exp(-dt / 135);
    const follow = 1 - Math.exp(-dt / 38);
    const active = moving && now - lastInput < 850;
    const pixels = raster.data,
      width = raster.width;
    pixels32.fill(transparentPearl);
    const sizeScale = scale * Math.max(0.85, diameter / 310);

    if (project) {
      for (let i = 0; i < count; i++) {
        const p = points[i];
        const t = ease((blend - p.delay) / (0.94 - p.delay));
        const source = colors
          ? (colors[p.index] + 2 * colors[p.index + 1] + colors[p.index + 2]) /
            1020
          : 0;
        const brightness = ease((source - 0.15) / 0.6);
        const alpha =
          fade *
          ((1 - t) * brightness * (0.15 + 0.65 * p.light) +
            t * (0.075 + 0.81 * p.light));
        const size = (0.75 + 0.85 * p.light) * sizeScale;
        energy[i] =
          alpha < 0.015 ? 0 : 255 * alpha * Math.min(3.5, size * size);
        const swirl = t * (1 - t) * 1.45;
        homeX[i] =
          (p.u - p.v * swirl) * filmHeight * (1 - t) +
          (cos * p.x - sin * p.y) * diameter * t;
        homeY[i] =
          (p.v + p.u * swirl) * filmHeight * (1 - t) +
          (sin * p.x + cos * p.y) * diameter * t;
      }
    }
    const inverseRadiusSq = 1 / (radius * radius);
    const left = Math.min(x, previousX) - radius;
    const right = Math.max(x, previousX) + radius;
    const topEdge = Math.min(y, previousY) - radius;
    const bottomEdge = Math.max(y, previousY) + radius;
    for (let i = 0; i < count; i++) {
      const light = energy[i];
      if (!light) continue;
      const baseX = homeX[i],
        baseY = homeY[i];
      // Sweep the whole segment so quick swipes don't leave gaps. Repel
      // nearby dots, curl them around the finger, and carry them along.
      if (
        active &&
        pressed &&
        baseX > left &&
        baseX < right &&
        baseY > topEdge &&
        baseY < bottomEdge
      ) {
        const along = lengthSq
          ? Math.max(
              0,
              Math.min(
                1,
                ((baseX - previousX) * vx + (baseY - previousY) * vy) /
                  lengthSq,
              ),
            )
          : 1;
        const rx = baseX - previousX - vx * along,
          ry = baseY - previousY - vy * along;
        const influence = Math.max(
          0,
          1 - (rx * rx + ry * ry) * inverseRadiusSq,
        );
        const force = influence * influence * fade * (0.65 + points[i].light);
        const drag = carry * force;
        const relax = 1 - decay + (follow - (1 - decay)) * influence;
        dx[i] += (force * (rx * 1.6 - ry * curl) - dx[i]) * relax + vx * drag;
        dy[i] += (force * (ry * 1.6 + rx * curl) - dy[i]) * relax + vy * drag;
      } else if (active || !pressed) {
        dx[i] = active ? dx[i] * decay : 0;
        dy[i] = active ? dy[i] * decay : 0;
      }

      const px = width / 2 + (baseX + dx[i]) * scale;
      const py = width / 2 + (baseY + dy[i]) * scale;
      if (px < 0 || py < 0 || px >= width - 1 || py >= width - 1) continue;
      // Share intensity between the four nearest pixels for subpixel motion.
      const ix = Math.floor(px),
        iy = Math.floor(py);
      const offset = (iy * width + ix) * 4 + 3;
      const fx = px - ix,
        bottom = light * (py - iy),
        top = light - bottom;
      pixels[offset] += top * (1 - fx);
      pixels[offset + 4] += top * fx;
      pixels[offset + 4 * width] += bottom * (1 - fx);
      pixels[offset + 4 * width + 4] += bottom * fx;
    }
    ctx.putImageData(raster, 0, 0);
    previousX = x;
    previousY = y;
    moving = active;
    if (moving) schedule();
  }
  return {
    update,
    dispose() {
      observer.disconnect();
      for (const type of events) window.removeEventListener(type, touch);
      window.removeEventListener("blur", release);
      canvas.remove();
      holder.removeAttribute("data-ready");
      film.style.removeProperty("--glass-radius");
      film.style.removeProperty("--dissolve");
    },
  };
}
