import { useEffect, useRef } from 'react';
import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, PerspectiveCamera, Scene, TorusGeometry, WebGLRenderer,
} from 'three';

/**
 * Floating 3D coins and bit-blocks behind the hero.
 * Loaded lazily, skipped for reduced-motion users, paused while off screen,
 * and kept to the edges so it never sits behind the headline.
 */
export default function ThreeScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return; // WebGL unavailable: the hero still looks complete without it
    }

    const small = window.innerWidth < 760;
    const scene = new Scene();
    const camera = new PerspectiveCamera(50, mount.clientWidth / Math.max(mount.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 0, 14);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    scene.add(new AmbientLight(0xffffff, 0.9));
    const sun = new DirectionalLight(0xfff2c4, 1.5);
    sun.position.set(4, 6, 8);
    scene.add(sun);

    const gold = new MeshStandardMaterial({ color: 0xffd23f, metalness: 0.5, roughness: 0.3 });
    const rimMat = new MeshStandardMaterial({ color: 0xf2672a, metalness: 0.35, roughness: 0.4 });
    const mats = [0xef3b4b, 0x3b82f6, 0x22b36b, 0x7c3aed].map(
      (c) => new MeshStandardMaterial({ color: c, metalness: 0.1, roughness: 0.55 }),
    );
    const capMat = new MeshStandardMaterial({ color: 0xfff8ec, metalness: 0.05, roughness: 0.7 });

    const coinGeo = new CylinderGeometry(0.55, 0.55, 0.12, 24);
    const rimGeo = new TorusGeometry(0.55, 0.09, 8, 24);
    const boxGeo = new BoxGeometry(1, 1, 1);
    const capGeo = new BoxGeometry(0.62, 0.62, 0.08);

    type Item = { obj: Group; baseY: number; speed: number; spin: number };
    const items: Item[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    /* keep everything on the right half so nothing drifts behind the headline */
    const spot = (): [number, number, number] => [rand(2.2, 10.5), rand(-4.6, 4.8), rand(-3, 1.5)];

    const coinCount = small ? 4 : 8;
    for (let i = 0; i < coinCount; i++) {
      const g = new Group();
      const disc = new Mesh(coinGeo, gold);
      disc.rotation.x = Math.PI / 2;
      g.add(disc, new Mesh(rimGeo, rimMat));
      g.position.set(...spot());
      scene.add(g);
      items.push({ obj: g, baseY: g.position.y, speed: rand(0.5, 1.1), spin: rand(0.8, 1.8) });
    }

    const blockCount = small ? 2 : 4;
    for (let i = 0; i < blockCount; i++) {
      const g = new Group();
      g.add(new Mesh(boxGeo, mats[i % mats.length]));
      const cap = new Mesh(capGeo, capMat);
      cap.position.z = 0.51;
      g.add(cap);
      g.position.set(...spot());
      g.rotation.set(rand(0, 0.6), rand(0, 0.6), 0);
      scene.add(g);
      items.push({ obj: g, baseY: g.position.y, speed: rand(0.4, 0.8), spin: rand(0.15, 0.4) });
    }

    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = mount.clientWidth, h = Math.max(mount.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(mount);

    let raf = 0;
    let running = false;
    let last = performance.now();
    let elapsed = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      items.forEach((it, i) => {
        it.obj.position.y = it.baseY + Math.sin(elapsed * it.speed + i) * 0.45;
        it.obj.rotation.y += dt * 0.5 * it.spin;
        it.obj.rotation.x += dt * 0.18 * it.spin;
      });
      camera.position.x += (target.x * 1.4 - camera.position.x) * Math.min(1, dt * 2.4);
      camera.position.y += (-target.y * 1.0 - camera.position.y) * Math.min(1, dt * 2.4);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      if (running) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!en.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(mount);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      renderer.dispose();
      [coinGeo, rimGeo, boxGeo, capGeo].forEach((g) => g.dispose());
      [gold, rimMat, capMat, ...mats].forEach((m) => m.dispose());
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="hero-3d" aria-hidden="true" />;
}
