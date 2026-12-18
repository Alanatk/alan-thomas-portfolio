import { useEffect, useInsertionEffect, useMemo, useRef, useState } from "react";
import { createRoot, extend, useFrame, useThree } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Group, LineSegments, Points, ShaderMaterial } from "three";

extend({ BufferAttribute, BufferGeometry, Group, LineSegments, Points, ShaderMaterial });

const camera = { position: [0, 0, 15], fov: 46 };
const renderer = { alpha: true, antialias: false, powerPreference: "low-power" };
const vertices = `
  uniform float uTime;
  uniform float uPointSize;
  varying float vDepth;

  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.43 + p.y * 0.7 + p.z) * 0.25;
    p.y += cos(uTime * 0.35 + p.x * 0.6) * 0.33;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uPointSize * (15.0 / -view.z);
    vDepth = 1.0 - smoothstep(10.0, 21.0, -view.z);
  }
`;
const particleFragment = `
  varying float vDepth;

  void main() {
    float radius = length(gl_PointCoord - vec2(0.5)) * 2.0;
    float halo = (1.0 - smoothstep(0.07, 1.0, radius)) * 0.25;
    float core = (1.0 - smoothstep(0.09, 0.34, radius)) * 0.66;
    gl_FragColor = vec4(0.36, 0.79, 0.98, (core + halo) * (0.4 + vDepth * 0.6));
  }
`;
const connectionFragment = `
  varying float vDepth;

  void main() {
    gl_FragColor = vec4(0.22, 0.74, 0.97, 0.13 + vDepth * 0.22);
  }
`;

function createNetwork(count) {
  const nodes = Array.from({ length: count }, () => [
    (Math.random() - 0.5) * 22,
    (Math.random() - 0.5) * 13,
    (Math.random() - 0.5) * 8,
  ]);
  const connections = [];

  nodes.forEach(([x, y, z], index) => {
    const nearby = [];
    for (let i = index + 1; i < count; i++) {
      const [a, b, c] = nodes[i];
      const distance = (x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2;
      if (distance < 16) nearby.push({ node: nodes[i], distance });
    }
    nearby.sort((a, b) => a.distance - b.distance);
    for (const { node } of nearby.slice(0, 3)) connections.push(x, y, z, ...node);
  });

  return {
    particles: new Float32Array(nodes.flat()),
    connections: new Float32Array(connections),
  };
}

function Network({ heroRef, active, compact }) {
  const group = useRef(null);
  const particleMaterial = useRef(null);
  const connectionMaterial = useRef(null);
  const time = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const advance = useThree((state) => state.advance);
  const { width, dpr } = useThree((state) => state.viewport);
  const data = useMemo(() => createNetwork(compact ? 32 : 68), [compact]);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPointSize: { value: (compact ? 7 : 9) * dpr },
  }), [compact, dpr]);

  useEffect(() => {
    if (!active) return;

    // The slow background drift does not need a full refresh-rate render loop.
    const interval = 1000 / (compact ? 30 : 60);
    let frame;
    let next = 0;
    function animate(now) {
      if (now >= next - 0.5) {
        advance(now / 1000, false);
        if (now - next >= interval) next = now;
        next += interval;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [active, advance, compact]);

  useEffect(() => {
    if (!active) return;
    const hero = heroRef.current;
    const move = (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.clientX = event.clientX;
      pointer.current.clientY = event.clientY;
    };
    const reset = () => {
      pointer.current.clientX = null;
      pointer.current.x = 0;
      pointer.current.y = 0;
    };

    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [active, heroRef]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    time.current += step;
    particleMaterial.current.uniforms.uTime.value = time.current;
    connectionMaterial.current.uniforms.uTime.value = time.current;

    // Coalesce high-frequency pointer events into one layout read per frame.
    const point = pointer.current;
    if (point.clientX != null && heroRef.current) {
      const bounds = heroRef.current.getBoundingClientRect();
      point.x = (point.clientX - bounds.left) / bounds.width - 0.5;
      point.y = (point.clientY - bounds.top) / bounds.height - 0.5;
      point.clientX = null;
    }
    const { x, y } = point;
    const rotation = group.current.rotation;
    const smoothing = 1 - Math.exp(-4 * step);
    const yaw = x * 0.24 + Math.sin(time.current * 0.25) * 0.07;
    rotation.x += (y * 0.16 - rotation.x) * smoothing;
    rotation.y += (yaw - rotation.y) * smoothing;
  });

  return (
    <group ref={group}>
      <group scale={[width / 19, 1, 1]}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.particles, 3]} />
          </bufferGeometry>
          <shaderMaterial ref={particleMaterial} uniforms={uniforms} vertexShader={vertices} fragmentShader={particleFragment} transparent depthWrite={false} />
        </points>
        <lineSegments frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.connections, 3]} />
          </bufferGeometry>
          <shaderMaterial ref={connectionMaterial} uniforms={uniforms} vertexShader={vertices} fragmentShader={connectionFragment} transparent depthWrite={false} />
        </lineSegments>
      </group>
    </group>
  );
}

export default function HeroNetwork({ heroRef, active, compact }) {
  const canvasRef = useRef(null);
  const rootRef = useRef(null);
  const [lost, setLost] = useState(false);
  const [size, setSize] = useState(null);

  useEffect(() => {
    if (lost) return;

    const canvas = canvasRef.current;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (width && height) setSize({ width, height });
    });
    const handleLoss = () => setLost(true);
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", handleLoss);

    return () => {
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", handleLoss);
    };
  }, [lost]);

  useEffect(() => {
    if (!size) return;
    if (lost) {
      rootRef.current?.unmount();
      rootRef.current = null;
      return;
    }

    const root = rootRef.current ??= createRoot(canvasRef.current);
    let current = true;

    root.configure({
      camera,
      gl: renderer,
      dpr: compact ? 1 : [1, 1.25],
      size,
      frameloop: "never",
    }).then(() => {
      if (current) root.render(<Network heroRef={heroRef} active={active} compact={compact} />);
    }).catch(() => {
      if (current) setLost(true);
    });

    return () => { current = false; };
  }, [size, lost, active, compact, heroRef]);

  // Strict Mode replays passive effects. Release the root only on final unmount.
  useInsertionEffect(() => () => {
    rootRef.current?.unmount();
    rootRef.current = null;
  }, []);

  return lost ? null : <canvas ref={canvasRef} className="hero-network" />;
}
