"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { fullscreenVertex } from "@/lib/glsl";

// Dark flowing "water" in the ANDMADE contact-page style. There is no lighting
// and no 3D: it's the classic domain-warped noise technique (Inigo Quilez's
// "warping"), stretched hard along x so it reads as long horizontal streams.
//
//   noise field p  ->  warp q = fbm(p)  ->  warp r = fbm(p + q)  ->  f = fbm(p + r)
//
// Each of f, q, r feeds one soft-edged colour region (black, charcoal, teal,
// navy, indigo). Grey lines and soft off-white crests trace some of
// the region boundaries, which is
// what reads as the wave "crests". Film grain at 12fps sits on top.
// Colours are display-space (flat canvas, no tone mapping).

/** "#rrggbb" -> GLSL vec3 in display space (0..1 per channel, no colour conversion). */
const srgb = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  const ch = (shift: number) => (((n >> shift) & 255) / 255).toFixed(4);
  return `vec3(${ch(16)}, ${ch(8)}, ${ch(0)})`;
};

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uSeed;
  uniform vec2  uRes;
  uniform vec2  uMouse;

  // palette
  const vec3 INK      = ${srgb("#000000")};
  const vec3 CHARCOAL = ${srgb("#141b1f")};
  const vec3 TEAL     = ${srgb("#002324")};
  const vec3 NAVY     = ${srgb("#00143d")};
  const vec3 INDIGO   = ${srgb("#0b1028")};
  const vec3 LINE     = ${srgb("#27272a")};   // soft grey edge lines
  const vec3 CREST    = ${srgb("#cfd8dc")};   // off-white crests
  const vec3 DEEP     = ${srgb("#060d22")};   // dark blue that the black fades into
  const vec3 HALO     = ${srgb("#15284f")};   // lighter blue leading up to a crest

  const float SPEED   = 0.12;  // overall pace (slow)
  const float SCALE   = 3.2;   // size of the shapes (lower = larger)
  const float STRETCH = 7.0;   // horizontal elongation of the streams
  const float WARP    = 1.2;   // how strongly the field folds into itself
  const float SOFT    = 0.2;   // half-width of the soft colour edges (wide = colours shade into each other)
  const float GRAIN   = 0.055;  // film grain strength

  float hash12(vec2 p) {
    return fract(sin(dot(p, vec2(41.31, 289.17))) * 15731.7431);
  }
  // sin-free hash for per-pixel grain: no banding or line artifacts
  float grainHash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  // smooth value noise
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i), b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  // 4-octave fbm, normalised to roughly 0..1
  float fbm(vec2 p) {
    float sum = 0.0, amp = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += amp * vnoise(p);
      p = p * 2.02 + vec2(11.3, 4.7);
      amp *= 0.5;
    }
    return sum / 0.9375;
  }
  // soft band centred on a threshold
  float region(float v, float edge) { return smoothstep(edge - SOFT, edge + SOFT, v); }
  // thin line on a threshold
  float contour(float v, float edge) { return 1.0 - smoothstep(0.0, 0.03, abs(v - edge)); }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;

    // the pointer gently pushes the field around it
    vec2 d = (uv - 0.5) * vec2(aspect, 1.0) - uMouse * vec2(aspect, 1.0);
    float push = exp(-dot(d, d) / 0.045);

    vec2 p = uv * vec2(aspect, 1.0) + d * push * 0.1;
    p.x /= 1.0 + STRETCH;                 // long horizontal streams
    p = p * SCALE + uSeed;

    float t = uTime * SPEED;
    vec2 q = vec2(fbm(p + vec2(t * 0.1, 0.0)),
                  fbm(p + vec2(4.6, 2.1) - t * 0.07));
    vec2 r = vec2(fbm(p + WARP * q + vec2(2.3, 8.1) + t * 0.15),
                  fbm(p + WARP * q + vec2(7.7, 3.4) - t * 0.12));
    float f = fbm(p + WARP * r);

    // a flicker of per-pixel noise on the edges so they dissolve like film
    float frame = floor(uTime * 12.0);
    vec2 px = floor(gl_FragCoord.xy);
    // edge shimmer: half per-pixel, half in cells stretched 3px along the flow.
    // The stretched part is what gives the edges their eerie, filmic drag.
    vec2 streakCell = floor(gl_FragCoord.xy * vec2(0.333, 1.0));
    float jitter = (mix(grainHash(px + frame * 17.0), grainHash(streakCell * 1.37 + frame * 11.0), 0.6) - 0.5) * 0.015;

    // base: black rising gradually into dark blue, then charcoal on the highs,
    // so dark areas read as deep water rather than flat black
    // base is dark blue, dipping toward black only at the very lowest values
    vec3 col = mix(INK, DEEP, smoothstep(0.05, 0.45, f) * 0.75 + 0.25);
    col = mix(col, CHARCOAL, region(f + jitter, 0.45) * 0.8);
    col = mix(col, TEAL,   region(q.x + jitter, 0.55) * 0.85);
    col = mix(col, NAVY,   region(r.y + jitter, 0.62) * 0.8);
    col = mix(col, INDIGO, region(q.y * f * 1.6 + jitter, 0.7) * 0.65);
    // large slow shadows so more of the frame falls to near-black
    float shadow = smoothstep(0.35, 0.65, vnoise(p * 0.6 + vec2(3.0, 11.0) + t * 0.05));
    col *= mix(1.0, 0.72, shadow);   // gentle dimming toward black

    // edge lines: soft grey on the colour boundaries, and off-white crests with
    // a faint glow on two of them. A slow mask keeps them to about half the edges.
    float mask = 1.0 - smoothstep(0.42, 0.6, vnoise(p * 1.5 + vec2(19.0, 3.0)));
    float grey = max(contour(q.x + jitter, 0.55), contour(q.y * f * 1.6 + jitter, 0.7));
    col = mix(col, LINE, grey * mask * 0.5);
    // Crests: soft, uneven light rather than a drawn line. A heavier shimmer
    // dissolves their edges, the width breathes, and their brightness fades in
    // and out along the length so no crest reads as one uniform stroke.
    float cj = jitter * 2.2;
    float cf = abs(f + cj - 0.45), cr = abs(r.y + cj - 0.62);
    float width = mix(0.025, 0.05, vnoise(p * 2.5 + vec2(t * 0.3, 5.0)));
    float crestCore = max(1.0 - smoothstep(0.0, width, cf), 1.0 - smoothstep(0.0, width, cr));
    crestCore *= crestCore;                                   // softer falloff
    float crestGlow = max(1.0 - smoothstep(0.0, 0.09, cf), 1.0 - smoothstep(0.0, 0.09, cr));
    float along = smoothstep(0.25, 0.85, vnoise(p * vec2(1.6, 3.0) + vec2(13.0, t * 0.2)));
    float crestMask = (1.0 - smoothstep(0.44, 0.62, vnoise(p * 1.2 + vec2(7.0, 41.0)))) * along;
    // a wide, soft blue lead-in around each crest, so the colour climbs
    // black -> dark blue -> lighter blue -> white instead of jumping
    float halo = max(1.0 - smoothstep(0.0, 0.2, cf), 1.0 - smoothstep(0.0, 0.2, cr));
    col = mix(col, HALO, halo * halo * 0.4 * crestMask);
    col = mix(col, CREST, (crestCore * 0.3 + crestGlow * 0.05) * crestMask);

    // film grain, 12fps
    col += (grainHash(px + frame * 31.0 + 7.0) - 0.5) * GRAIN;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function makeUniforms() {
  return {
    uTime: { value: 0 },
    uSeed: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2() },
  };
}
type Uniforms = ReturnType<typeof makeUniforms>;

function Water() {
  const { size } = useThree();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const initial = useMemo(() => makeUniforms(), []);
  const mouse = useRef(new THREE.Vector2());

  useEffect(() => {
    // a fresh composition on every visit
    if (mat.current) (mat.current.uniforms as Uniforms).uSeed.value = Math.random() * 40;
    const onMove = (e: PointerEvent) =>
      mouse.current.set(e.clientX / window.innerWidth - 0.5, 0.5 - e.clientY / window.innerHeight);
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms as Uniforms;
    u.uTime.value += dt;
    u.uRes.value.set(size.width, size.height);
    u.uMouse.value.lerp(mouse.current, 1 - Math.exp(-dt * 2));
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={fullscreenVertex} fragmentShader={fragment} uniforms={initial} depthWrite={false} />
    </mesh>
  );
}

/** Fills its positioned parent; pauses when scrolled out of view. */
export default function WaveBackground({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      <Canvas dpr={[1, 2]} frameloop={inView ? "always" : "never"} gl={{ antialias: false }} flat>
        <Water />
      </Canvas>
    </div>
  );
}
