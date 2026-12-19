"use client";

import { Canvas, useFrame, type ThreeElements } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  PresentationControls,
  useVideoTexture,
} from "@react-three/drei";
import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { player } from "@/lib/player";
import { drawMac, drawPhone, type Fonts } from "@/lib/screens";
import { screenMedia } from "@/content";

type Kind = "phone" | "mac";
type GroupProps = ThreeElements["group"];

/* ------------------------------------------------------------------ geometry */

function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Flat rounded rectangle with 0..1 UVs (ShapeGeometry UVs are in shape units). */
function roundedPlane(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 16);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  uv.needsUpdate = true;
  return g;
}

function extruded(w: number, h: number, r: number, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(roundedShape(w, h, r), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 32,
  });
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------ live screens */

const SIZES: Record<Kind, [number, number]> = { phone: [620, 1344], mac: [1600, 1000] };

function readFonts(): Fonts {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string, fb: string) => s.getPropertyValue(n).trim() || fb;
  return {
    display: v("--font-bitcount", "monospace"),
    sans: v("--font-inter-tight", "system-ui, sans-serif"),
    mono: v("--font-plex-mono", "ui-monospace, monospace"),
  };
}

type ScreenState = { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; fonts: Fonts; acc: number };

function CanvasScreenMaterial({ kind }: { kind: Kind }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const screen = useRef<ScreenState | null>(null);

  // The canvas + texture are created once on the client and attached imperatively.
  useEffect(() => {
    const c = document.createElement("canvas");
    [c.width, c.height] = SIZES[kind];
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    screen.current = { ctx: c.getContext("2d")!, tex, fonts: readFonts(), acc: 1 };
    if (mat.current) {
      mat.current.map = tex;
      mat.current.color.set("#ffffff");
      mat.current.needsUpdate = true;
    }
    return () => {
      tex.dispose();
      screen.current = null;
    };
  }, [kind]);

  useFrame(({ clock }, dt) => {
    const s = screen.current;
    if (!s) return;
    s.acc += dt;
    if (s.acc < 1 / 30) return; // ~30fps is plenty for UI
    s.acc = 0;
    const [w, h] = SIZES[kind];
    (kind === "phone" ? drawPhone : drawMac)(s.ctx, w, h, clock.elapsedTime, s.fonts);
    s.tex.needsUpdate = true;
  });

  return <meshBasicMaterial ref={mat} color="#05070c" toneMapped={false} />;
}

function VideoScreenMaterial({ src }: { src: string }) {
  const tex = useVideoTexture(src, { muted: true, loop: true, playsInline: true, start: true });
  return <meshBasicMaterial map={tex} toneMapped={false} />;
}

function Screen({ kind, w, h, r, position }: { kind: Kind; w: number; h: number; r: number; position: [number, number, number] }) {
  const geo = useMemo(() => roundedPlane(w, h, r), [w, h, r]);
  const src = screenMedia[kind];
  return (
    <group position={position}>
      <mesh
        geometry={geo}
        onClick={(e) => {
          e.stopPropagation();
          player.next();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        {src ? (
          <Suspense fallback={<CanvasScreenMaterial kind={kind} />}>
            <VideoScreenMaterial src={src} />
          </Suspense>
        ) : (
          <CanvasScreenMaterial kind={kind} />
        )}
      </mesh>
      {/* glossy cover glass picks up the environment reflections */}
      <mesh geometry={geo} position-z={0.0006} raycast={() => null}>
        <meshPhysicalMaterial transparent opacity={0.1} roughness={0.04} metalness={0} clearcoat={1} envMapIntensity={1.4} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ iPhone */

const titanium = { color: "#c3c0b9", metalness: 1, roughness: 0.32 } as const;

export function IPhone(props: GroupProps) {
  const W = 0.74, H = 1.52, R = 0.115, D = 0.075, B = 0.01;
  const depth = D - B * 2;

  const geo = useMemo(() => {
    const body = extruded(W, H, R, depth, B);
    body.translate(0, 0, -depth / 2);
    return {
      body,
      glass: roundedPlane(W + 0.01, H + 0.01, R + 0.005),
      island: roundedPlane(0.2, 0.058, 0.029),
      plateau: extruded(0.32, 0.32, 0.085, 0.004, 0.004),
    };
  }, [depth]);

  const lenses: [number, number][] = [[-0.065, 0.065], [-0.065, -0.065], [0.07, 0]];

  return (
    <group {...props}>
      <mesh geometry={geo.body} castShadow>
        <meshStandardMaterial {...titanium} />
      </mesh>
      {/* front black glass */}
      <mesh geometry={geo.glass} position-z={D / 2 + 0.0004}>
        <meshPhysicalMaterial color="#050608" roughness={0.1} clearcoat={1} />
      </mesh>
      <Screen kind="phone" w={W - 0.055} h={H - 0.055} r={R - 0.03} position={[0, 0, D / 2 + 0.001]} />
      <mesh geometry={geo.island} position={[0, H / 2 - 0.085, D / 2 + 0.0022]}>
        <meshBasicMaterial color="#000" />
      </mesh>

      {/* frosted back glass */}
      <mesh geometry={geo.glass} position-z={-D / 2 - 0.0004} rotation-y={Math.PI}>
        <meshPhysicalMaterial color="#cfd4da" roughness={0.55} metalness={0.15} clearcoat={0.3} />
      </mesh>
      <group position={[-W / 2 + 0.21, H / 2 - 0.21, -D / 2 - 0.001]} rotation-y={Math.PI}>
        <mesh geometry={geo.plateau}>
          <meshPhysicalMaterial color="#d7dbe0" roughness={0.15} metalness={0.3} clearcoat={1} />
        </mesh>
        {lenses.map(([x, y], i) => (
          <group key={i} position={[x, y, 0.012]} rotation-x={Math.PI / 2}>
            <mesh>
              <cylinderGeometry args={[0.058, 0.058, 0.018, 48]} />
              <meshStandardMaterial {...titanium} />
            </mesh>
            <mesh position-y={0.0095}>
              <cylinderGeometry args={[0.046, 0.046, 0.002, 48]} />
              <meshPhysicalMaterial color="#05070c" roughness={0.05} clearcoat={1} metalness={0.5} />
            </mesh>
            <mesh position-y={0.011}>
              <cylinderGeometry args={[0.018, 0.018, 0.001, 32]} />
              <meshPhysicalMaterial color="#1d2a4a" roughness={0} metalness={1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* buttons */}
      {[
        [-1, 0.47, 0.065],
        [-1, 0.33, 0.12],
        [-1, 0.18, 0.12],
        [1, 0.28, 0.18],
      ].map(([side, y, len], i) => (
        <mesh key={i} position={[side * (W / 2 + B + 0.004), y, 0]}>
          <boxGeometry args={[0.01, len, 0.026]} />
          <meshStandardMaterial {...titanium} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------------------------------------------- MacBook */

const aluminium = { color: "#e1e4e8", metalness: 0.75, roughness: 0.42 } as const;

const BW = 3.0, BD = 2.1, BT = 0.06, BR = 0.12, BB = 0.008;
const LH = 2.02, LT = 0.028, LB = 0.006;
const COLS = 14, ROWS = 6;

export function MacBook({ open = true, ...props }: GroupProps & { open?: boolean }) {
  const lid = useRef<THREE.Group>(null);
  const keys = useRef<THREE.InstancedMesh>(null);
  const [override, setOverride] = useState<boolean | null>(null);
  const isOpen = override ?? open;

  const geo = useMemo(() => {
    const base = extruded(BW, BD, BR, BT - BB * 2, BB);
    base.rotateX(-Math.PI / 2);
    base.translate(0, BB, 0);
    const lidG = extruded(BW, LH, BR, LT - LB * 2, LB);
    lidG.translate(0, LH / 2, -(LT - LB));
    return {
      base,
      lid: lidG,
      well: roundedPlane(2.62, 1.02, 0.035),
      pad: roundedPlane(1.25, 0.78, 0.045),
      bezel: roundedPlane(BW - 0.01, LH - 0.01, BR - 0.005),
      notch: roundedPlane(0.32, 0.07, 0.025),
    };
  }, []);

  useEffect(() => {
    const k = keys.current;
    if (!k) return;
    const m = new THREE.Matrix4();
    let i = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = (c - (COLS - 1) / 2) * 0.182;
        const z = (r - (ROWS - 1) / 2) * 0.158;
        const hidden = r === ROWS - 1 && c >= 4 && c <= 9; // spacebar gap
        m.makeScale(hidden ? 0.0001 : 1, 1, r === 0 ? 0.6 : 1).setPosition(x, 0, z);
        k.setMatrixAt(i++, m);
      }
    }
    m.makeScale(6.6, 1, 1).setPosition(0.091, 0, ((ROWS - 1) / 2) * 0.158);
    k.setMatrixAt(i, m);
    k.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, dt) => {
    if (!lid.current) return;
    const target = isOpen ? -0.3 : Math.PI / 2;
    lid.current.rotation.x = THREE.MathUtils.damp(lid.current.rotation.x, target, 3.2, dt);
  });

  return (
    <group {...props}>
      <mesh
        geometry={geo.base}
        castShadow
        onClick={(e) => {
          e.stopPropagation();
          setOverride(!isOpen);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <meshStandardMaterial {...aluminium} />
      </mesh>
      <mesh geometry={geo.well} rotation-x={-Math.PI / 2} position={[0, BT + 0.0005, -0.3]}>
        <meshStandardMaterial color="#2b2e34" roughness={0.7} metalness={0.4} />
      </mesh>
      <instancedMesh ref={keys} args={[undefined, undefined, COLS * ROWS + 1]} position={[0, BT + 0.005, -0.3]}>
        <boxGeometry args={[0.16, 0.008, 0.14]} />
        <meshStandardMaterial color="#16171b" roughness={0.85} metalness={0} envMapIntensity={0.3} />
      </instancedMesh>
      <mesh geometry={geo.pad} rotation-x={-Math.PI / 2} position={[0, BT + 0.0006, 0.58]}>
        <meshPhysicalMaterial color="#c9cdd3" roughness={0.22} metalness={0.8} clearcoat={0.4} />
      </mesh>

      <group ref={lid} position={[0, BT, -BD / 2 + 0.035]} rotation-x={Math.PI / 2}>
        <mesh geometry={geo.lid} castShadow>
          <meshStandardMaterial {...aluminium} />
        </mesh>
        <mesh geometry={geo.bezel} position={[0, LH / 2, 0.0005]}>
          <meshPhysicalMaterial color="#040507" roughness={0.12} clearcoat={1} />
        </mesh>
        <Screen kind="mac" w={2.86} h={1.7875} r={0.025} position={[0, LH / 2 + 0.03, 0.001]} />
        <mesh geometry={geo.notch} position={[0, LH / 2 + 0.03 + 1.7875 / 2 - 0.02, 0.0025]}>
          <meshBasicMaterial color="#000" />
        </mesh>
        <mesh position={[0, 0, -0.018]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.02, 0.02, BW - 0.6, 24]} />
          <meshStandardMaterial color="#2a2c30" metalness={0.8} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/* ----------------------------------------------------------- stage & canvas */

const InView = createContext(false);

function Studio({ shadowY = -1, shadowScale = 6 }: { shadowY?: number; shadowScale?: number }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
          <Lightformer form="ring" color="#9ecbff" intensity={8} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={6} />
          <Lightformer form="rect" color="#f2b8ef" intensity={2.2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 4, 1]} />
          <Lightformer form="rect" color="#ffffff" intensity={3} rotation-y={Math.PI} position={[0, 2, 8]} scale={[10, 2, 1]} />
        </group>
      </Environment>
      <ContactShadows position={[0, shadowY, 0]} opacity={0.35} scale={shadowScale} blur={2.6} far={3} color="#1b3a6b" />
    </>
  );
}

/** Follows the pointer, and spins a full turn on double-click. */
function Tilt({ children, amount = 1 }: { children: ReactNode; amount?: number }) {
  const g = useRef<THREE.Group>(null);
  const spin = useRef(0);
  useFrame(({ pointer }, dt) => {
    if (!g.current) return;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, spin.current + pointer.x * 0.35 * amount, 3, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -pointer.y * 0.18 * amount, 3, dt);
  });
  return (
    <group ref={g} onDoubleClick={() => (spin.current += Math.PI * 2)}>
      {children}
    </group>
  );
}

function DeviceCanvas({
  children,
  camera,
  className = "",
}: {
  children: ReactNode;
  camera: { position: [number, number, number]; fov: number };
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <Canvas
        dpr={[1, 2]}
        frameloop={inView ? "always" : "never"}
        camera={camera}
        gl={{ alpha: true, antialias: true }}
        style={{ touchAction: "pan-y" }}
      >
        <InView.Provider value={inView}>
          <Suspense fallback={null}>{children}</Suspense>
        </InView.Provider>
      </Canvas>
    </div>
  );
}

const drag = {
  snap: true,
  speed: 1.6,
  polar: [-0.35, 0.35] as [number, number],
  azimuth: [-0.9, 0.9] as [number, number],
};

/** Lid opens the first time the canvas scrolls into view. */
function OpeningMacBook(props: GroupProps) {
  const inView = useContext(InView);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!inView || open) return;
    const t = setTimeout(() => setOpen(true), 250);
    return () => clearTimeout(t);
  }, [inView, open]);
  return <MacBook open={open} {...props} />;
}

export function PhoneScene({ className }: { className?: string }) {
  return (
    <DeviceCanvas className={className} camera={{ position: [0, 0, 4.4], fov: 30 }}>
      <Studio shadowY={-0.98} shadowScale={4} />
      <PresentationControls global {...drag}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5}>
          <Tilt>
            <IPhone rotation={[0.05, -0.32, 0.04]} />
          </Tilt>
        </Float>
      </PresentationControls>
    </DeviceCanvas>
  );
}

export function MacScene({ className }: { className?: string }) {
  return (
    <DeviceCanvas className={className} camera={{ position: [0, 2.1, 6.8], fov: 32 }}>
      <Studio shadowY={-0.62} shadowScale={8} />
      <PresentationControls global {...drag} polar={[-0.2, 0.25]}>
        <Float speed={1} rotationIntensity={0.1} floatIntensity={0.25}>
          <Tilt amount={0.6}>
            <OpeningMacBook position={[0, -0.6, 0.2]} rotation={[0.08, -0.18, 0]} />
          </Tilt>
        </Float>
      </PresentationControls>
    </DeviceCanvas>
  );
}

export function DuoScene({ className }: { className?: string }) {
  return (
    <DeviceCanvas className={className} camera={{ position: [0, 1.6, 6.2], fov: 32 }}>
      <Studio shadowY={-0.72} shadowScale={10} />
      <PresentationControls global {...drag}>
        <Tilt amount={0.5}>
          <OpeningMacBook position={[-0.45, -0.7, -0.2]} rotation={[0.06, 0.22, 0]} />
          <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.6}>
            <IPhone position={[1.5, 0.05, 0.9]} rotation={[0.02, -0.5, 0.06]} scale={0.95} />
          </Float>
        </Tilt>
      </PresentationControls>
    </DeviceCanvas>
  );
}
