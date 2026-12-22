import * as T from "three";
import {
  fluid,
  integrate,
  pointsFragment,
  pointsVertex,
  quad,
} from "./shaders";

export function mountCloud(
  holder: HTMLElement,
  frame: HTMLCanvasElement,
  small: boolean,
  schedule: () => void,
) {
  const film = frame.parentElement!;
  const opening = document.querySelector<HTMLElement>(".bio-window")!;
  const sample = document.createElement("canvas");
  sample.width = 320;
  sample.height = 180;
  const brush = sample.getContext("2d", { alpha: false });
  if (!brush) return;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "default",
  });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;
  const photo = new T.CanvasTexture(sample);
  photo.generateMipmaps = false;
  photo.minFilter = T.LinearFilter;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: false,
  });
  renderer.setClearColor(0x000000, 0);
  holder.append(canvas);
  const targets: T.WebGLRenderTarget[] = [];
  function target(n: number, precise = false) {
    const filter = precise ? T.NearestFilter : T.LinearFilter;
    const t = new T.WebGLRenderTarget(n, n, {
      type: precise ? T.FloatType : T.HalfFloatType,
      minFilter: filter,
      magFilter: filter,
      depthBuffer: false,
    });
    targets.push(t);
    return t;
  }
  function pair(n: number, precise = false) {
    let read = target(n, precise),
      write = target(n, precise);
    return {
      get texture() {
        return read.texture;
      },
      get destination() {
        return write;
      },
      swap() {
        [read, write] = [write, read];
      },
    };
  }
  const velocity = pair(256),
    density = pair(512),
    pressure = pair(256),
    scratch = target(256);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 1000);
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const group = new T.Group();
  group.position.set(0.343, 0.16, -1);
  const rad = T.MathUtils.degToRad;
  group.rotation.set(rad(-28.4), rad(390), rad(4.92));
  scene.add(group);
  const uniforms = {
    photo: { value: photo },
    filmScale: { value: new T.Vector2() },
    filmCenter: { value: new T.Vector2() },
    blend: { value: 0 },
    field: { value: null as T.Texture | null },
    velocity: { value: velocity.texture },
    density: { value: density.texture },
    aux: { value: null as T.Texture | null },
    operation: { value: 0 },
    radius: { value: 0 },
    aspect: { value: 1 },
    start: { value: new T.Vector2() },
    end: { value: new T.Vector2() },
    force: { value: new T.Vector2() },
    time: { value: 0 },
    step60: { value: 1 },
    formation: { value: 0 },
    returnRate: { value: 0.0002 },
    clip: { value: new T.Matrix4() },
    toLocal: { value: new T.Matrix3() },
    origin: { value: null as T.Texture | null },
    positions: { value: null as T.Texture | null },
    dpr: { value: 1 },
    brightness: { value: 1 },
  };
  const passOptions = {
    uniforms,
    vertexShader: quad,
    depthTest: false,
    depthWrite: false,
  };
  const flowMaterial = new T.ShaderMaterial({
    ...passOptions,
    fragmentShader: fluid,
  });
  const updateMaterial = new T.ShaderMaterial({
    ...passOptions,
    fragmentShader: integrate,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), flowMaterial);
  const dotsMaterial = new T.ShaderMaterial({
    uniforms,
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const dots = new T.Points(new T.BufferGeometry(), dotsMaterial);
  dots.frustumCulled = false;
  group.add(dots);
  const side = small ? 128 : 384,
    count = side * side;
  const uv = new Float32Array(count * 3),
    noise = new Float32Array(count * 4),
    seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    uv[3 * i] = ((i % side) + 0.5) / side;
    uv[3 * i + 1] = (Math.floor(i / side) + 0.5) / side;
    for (let j = 0; j < 4; j++) {
      noise[4 * i + j] = Math.random();
      seeds[4 * i + j] = Math.random() * 2 - 1;
    }
  }
  const origins = new T.DataTexture(
    seeds,
    side,
    side,
    T.RGBAFormat,
    T.FloatType,
  );
  origins.needsUpdate = true;
  uniforms.origin.value = origins;
  const positions = pair(side, true);
  dots.geometry.setAttribute("position", new T.BufferAttribute(uv, 3));
  dots.geometry.setAttribute("random", new T.BufferAttribute(noise, 4));
  canvas.dataset.points = String(count);
  const base = new T.Vector3(-1.17, 0, 6),
    aim = base.clone();
  camera.position.copy(base);
  const rotation = new T.Matrix4(),
    projection = new T.Matrix4(),
    center = new T.Vector3();
  let width = 1,
    height = 1,
    layout = { x: 0.5, y: 0.5, diameter: 1 };
  function frameCamera() {
    const u = uniforms.blend.value;
    group.rotation.set(
      rad(-28.4 + u * 6),
      rad(390 - u * 8),
      rad(4.92 + u * 32),
    );
    group.updateMatrixWorld();
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    center.copy(group.position).project(camera);
    camera.projectionMatrix.elements[8] += center.x - (layout.x * 2 - 1);
    camera.projectionMatrix.elements[9] += center.y - (1 - layout.y * 2);
    projection.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    uniforms.clip.value.multiplyMatrices(projection, group.matrixWorld);
    rotation
      .extractRotation(group.matrixWorld)
      .transpose()
      .multiply(camera.matrixWorld);
    uniforms.toLocal.value.setFromMatrix4(rotation);
  }
  const pointer = new T.Vector2(),
    last = new T.Vector2();
  let previousMove = -Infinity,
    lastInput = -Infinity,
    dirty = false,
    flowing = false;
  function move(e: PointerEvent) {
    if (!running || !e.isPrimary || uniforms.blend.value < 0.15) return;
    wake();
    const now = performance.now();
    pointer.set(e.clientX / width, 1 - e.clientY / height);
    if (now - previousMove > 50) last.copy(pointer);
    previousMove = now;
    aim.set(
      base.x - (2 * pointer.x - 1) * 0.72,
      base.y + (1 - 2 * pointer.y) * 1.35,
      base.z,
    );
    dirty = true;
  }
  function reset() {
    if (running && uniforms.blend.value > 0.15) wake();
    aim.copy(base);
    previousMove = -Infinity;
  }
  function flowPass(
    op: number,
    source: T.Texture,
    destination: T.WebGLRenderTarget,
  ) {
    uniforms.operation.value = op;
    uniforms.aux.value = op === 6 ? scratch.texture : null;
    uniforms.field.value = source;
    uniforms.velocity.value = velocity.texture;
    renderer.setRenderTarget(destination);
    renderer.render(plane, screen);
  }
  function advance(
    op: number,
    source: T.Texture,
    channel: ReturnType<typeof pair>,
  ) {
    flowPass(op, source, channel.destination);
    channel.swap();
  }
  function fluidStep(now: number) {
    plane.material = flowMaterial;
    if (dirty) {
      const dx = (pointer.x - last.x) * width,
        dy = (pointer.y - last.y) * height;
      const length = Math.hypot(dx, dy);
      if (length > 0.01) {
        const mult = Math.min(10, (length * 10) / 15);
        uniforms.force.value.set(dx * mult, dy * mult).clampScalar(-330, 330);
        uniforms.start.value.copy(last);
        uniforms.end.value.copy(pointer);
        uniforms.radius.value =
          Math.min(length / 5, 1) * 0.14 * (small ? 0.8 : 1);
        advance(0, velocity.texture, velocity);
        advance(1, density.texture, density);
        lastInput = now;
        flowing = true;
      }
      dirty = false;
      last.copy(pointer);
    }
    // Retire the fluid solver after the wake fades. The surface keeps moving.
    if (!flowing) return;
    if (now - lastInput > 1750) {
      for (const buffer of [velocity, density, pressure]) {
        renderer.setRenderTarget(buffer.destination);
        renderer.clear();
        buffer.swap();
      }
      flowing = false;
      return;
    }
    flowPass(2, velocity.texture, scratch); // curl
    advance(3, scratch.texture, velocity); // vorticity confinement
    flowPass(4, velocity.texture, scratch); // divergence
    advance(5, pressure.texture, pressure);
    for (let i = 0; i < 5; i++) advance(6, pressure.texture, pressure);
    advance(7, pressure.texture, velocity);
    advance(8, velocity.texture, velocity);
    advance(9, density.texture, density);
  }
  let initialized = false;
  // Once the cloud forms, the surface itself becomes the spring target.
  // A swipe can then pull particles apart without leaving a permanent gap.
  function captureSurface() {
    const home = target(side, true);
    renderer.setRenderTarget(home);
    renderer.render(plane, screen);
    uniforms.origin.value = home.texture;
    origins.dispose();
  }
  function evolve() {
    plane.material = updateMaterial;
    uniforms.field.value = initialized ? positions.texture : origins;
    uniforms.velocity.value = velocity.texture;
    uniforms.density.value = density.texture;
    renderer.setRenderTarget(positions.destination);
    renderer.render(plane, screen);
    positions.swap();
    initialized = true;
  }
  function draw() {
    uniforms.positions.value = positions.texture;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }
  let running = false,
    lastFrame = 0,
    time = 0,
    disposed = false;
  let lastChange = 0;
  function wake() {
    lastChange = performance.now();
    if (running && !disposed) schedule();
  }
  function formSurface() {
    uniforms.formation.value = 1;
    for (let i = 0; i < 10; i++) evolve();
    captureSurface();
  }
  function animate(now: number) {
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) * 0.001) : 1 / 60;
    lastFrame = now;
    time += dt;
    uniforms.time.value = time;
    uniforms.step60.value = dt * 60;
    camera.position.lerp(aim, 1 - Math.pow(0.95, dt * 60));
    frameCamera();
    fluidStep(now);
    if (!initialized) formSurface();
    const age = now - lastInput;
    uniforms.returnRate.value = age > 180 && age < 2200 ? 0.054 : 0.012;
    evolve();
    draw();
    if (!holder.hasAttribute("data-ready"))
      holder.setAttribute("data-ready", "");
    if (flowing || now - lastChange < 1000 || age < 2200) schedule();
  }
  function resize() {
    width = Math.max(1, holder.clientWidth);
    height = Math.max(1, holder.clientHeight);
    const rect = film.getBoundingClientRect();
    const frameHeight = Math.max(rect.height, (rect.width * 9) / 16);
    const center = (rect.top + rect.height / 2) / height;
    const gap = opening.getBoundingClientRect();
    layout = {
      x: 0.5,
      y: center,
      diameter: Math.max(
        1,
        Math.min(frameHeight * 0.66, gap.width * 0.91, gap.height * 0.86),
      ),
    };
    uniforms.filmScale.value.set(
      (2 * frameHeight) / width,
      (2 * frameHeight) / height,
    );
    uniforms.filmCenter.value.set(0, 1 - 2 * center);
    film.style.setProperty("--glass-radius", frameHeight * 0.464 + "px");
    const dpr = Math.min(1.6, window.devicePixelRatio);
    uniforms.aspect.value = camera.aspect = width / height;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const s = layout.diameter / (height * 0.94);
    group.scale.set(5 * s, 5 * s, 6 * s);
    uniforms.dpr.value =
      dpr *
      (small
        ? T.MathUtils.clamp(layout.diameter / 300, 0.8, 1.4)
        : T.MathUtils.clamp(layout.diameter / 495, 0.47, 1.5));
    uniforms.brightness.value = small ? 3.25 : 1.4;
    frameCamera();
    wake();
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(holder);
  observer.observe(film);
  observer.observe(opening);
  // Compile the particle materials while idle, before the first scroll.
  const warmup = window.requestIdleCallback?.(() => {
    if (!disposed && !initialized && !document.hidden) {
      formSurface();
      draw();
    }
  });
  let sampledFrame = 0;
  function update(
    now: number,
    blend: number,
    frameNumber: number,
    paint: (context: CanvasRenderingContext2D) => void,
  ) {
    if (disposed) return;
    if (blend === 0) {
      if (running) {
        holder.removeAttribute("data-ready");
        film.style.removeProperty("--dissolve");
        running = false;
        lastFrame = 0;
      }
      return;
    }
    if (!running || uniforms.blend.value !== blend) {
      running = true;
      lastChange = now;
      uniforms.blend.value = blend;
      film.style.setProperty("--dissolve", String(blend));
    }
    if (blend < 0.94 && sampledFrame !== frameNumber) {
      paint(brush!);
      sampledFrame = frameNumber;
      photo.needsUpdate = true;
    }
    animate(now);
  }
  window.addEventListener("pointerdown", move, { passive: true });
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerup", reset);
  document.addEventListener("pointerleave", reset);
  return {
    update,
    dispose() {
      disposed = true;
      if (warmup !== undefined) window.cancelIdleCallback(warmup);
      observer.disconnect();
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", reset);
      document.removeEventListener("pointerleave", reset);
      for (const t of targets) t.dispose();
      if (uniforms.origin.value === origins) origins.dispose();
      dots.geometry.dispose();
      plane.geometry.dispose();
      flowMaterial.dispose();
      updateMaterial.dispose();
      dotsMaterial.dispose();
      photo.dispose();
      holder.removeAttribute("data-ready");
      film.style.removeProperty("--dissolve");
      film.style.removeProperty("--glass-radius");
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
