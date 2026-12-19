"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { fullscreenVertex, noiseGLSL } from "@/lib/glsl";
import { palettes, player } from "@/lib/player";

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2  uRes;
  uniform vec2  uMouse;
  uniform vec3  uTop;
  uniform vec3  uMid;
  uniform vec3  uDeep;
  uniform vec3  uAccent;

  ${noiseGLSL}

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    float t = uTime * 0.035;

    // Domain warp, stretched vertically -> tall, slow, liquid ribbons
    vec2 q = vec2(p.x * 1.1, p.y * 0.22 - t * 0.7);
    vec2 w = vec2(fbm(q + vec2(0.0, t)), fbm(q + vec2(5.2, 1.3) - t));
    w += uMouse * 0.08;
    float n = fbm(vec2(p.x * 1.35 + w.x * 1.2, p.y * 0.32 + w.y * 0.8 + t * 0.5));
    n = n * 0.5 + 0.5;

    float ribbons = smoothstep(0.3, 0.85, n);
    vec3 col = mix(uMid, uDeep, ribbons);

    // Accent pools rising from the lower corners
    float pinkA = smoothstep(0.62, 0.0, length(vec2((uv.x - 0.02) * aspect * 0.9, uv.y + 0.05)));
    float pinkB = smoothstep(0.55, 0.0, length(vec2((uv.x - 1.0) * aspect * 1.1, (uv.y - 0.35) * 0.8)));
    float pink = (pinkA + pinkB * 0.8) * (0.55 + 0.45 * fbm(p * 1.3 + vec2(t, -t)));
    col = mix(col, uAccent, clamp(pink, 0.0, 1.0) * 0.9);

    // Bright wash at the top that recedes as you scroll
    float wash = smoothstep(0.3, 1.05, uv.y + 0.18 - uScroll * 0.65);
    col = mix(col, uTop, wash * (1.0 - ribbons * 0.4));

    // Thin glassy highlights following the warp
    float streak = pow(abs(sin((p.x + w.x * 0.6) * 5.0 + t * 2.0)), 22.0);
    col += streak * 0.09 * (1.0 - wash);

    // Film grain + faint paper fibres
    float g = hash(gl_FragCoord.xy + fract(uTime * 7.0) * 113.0) - 0.5;
    col += g * 0.055;
    float fib = snoise(vec2(gl_FragCoord.x * 0.6, gl_FragCoord.y * 0.035));
    col += fib * 0.012;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function makeUniforms() {
  const c = palettes[0].colors;
  return {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2() },
    uTop: { value: new THREE.Color(c[0]) },
    uMid: { value: new THREE.Color(c[1]) },
    uDeep: { value: new THREE.Color(c[2]) },
    uAccent: { value: new THREE.Color(c[3]) },
  };
}
type Uniforms = ReturnType<typeof makeUniforms>;

function Plane() {
  const { size } = useThree();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const initialUniforms = useMemo(() => makeUniforms(), []);

  // Pointer + scroll are read from window, since the canvas ignores pointer events.
  const input = useRef({ mouse: new THREE.Vector2(), scroll: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      input.current.mouse.set(e.clientX / window.innerWidth - 0.5, 0.5 - e.clientY / window.innerHeight);
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      input.current.scroll = max > 0 ? window.scrollY / max : 0;
    };
    onScroll();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const targets = useMemo(() => palettes.map((p) => p.colors.map((c) => new THREE.Color(c))), []);

  useFrame((_, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms as Uniforms;
    const { mouse, scroll } = input.current;
    u.uTime.value += dt;
    u.uRes.value.set(size.width, size.height);
    u.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 2));
    u.uScroll.value = THREE.MathUtils.damp(u.uScroll.value, scroll, 4, dt);
    const t = targets[player.getPalette()];
    const k = 1 - Math.exp(-dt * 2.5);
    u.uTop.value.lerp(t[0], k);
    u.uMid.value.lerp(t[1], k);
    u.uDeep.value.lerp(t[2], k);
    u.uAccent.value.lerp(t[3], k);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={fullscreenVertex} fragmentShader={fragment} uniforms={initialUniforms} depthWrite={false} />
    </mesh>
  );
}

export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <Canvas dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: "high-performance" }} flat>
        <Plane />
      </Canvas>
    </div>
  );
}
