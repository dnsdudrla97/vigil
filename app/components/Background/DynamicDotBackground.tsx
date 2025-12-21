"use client";

import { useRef, useMemo, useEffect, useState, useCallback } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { vertexShader, fragmentShader } from "./shaders";

const parseColor = (hex: string): [number, number, number] => {
  const color = new THREE.Color(hex);
  return [color.r, color.g, color.b];
};

interface CloudPlaneProps {
  mousePosition: React.RefObject<{ x: number; y: number }>;
  mouseActive: React.MutableRefObject<boolean>;
  onFrame?: () => void;
  baseColor?: string;
  cloudColor?: string;
  highlightColor?: string;
  accentColor?: string;
  density?: number;
  speed?: number;
  opacity?: number;
  contrast?: number;
  mouseStrength?: number;
}

function CloudPlane({
  mousePosition,
  mouseActive,
  onFrame,
  baseColor = "#04060d",
  cloudColor = "#0c1d3a",
  highlightColor = "#3c8aff",
  accentColor = "#0000ff",
  density = 0.66,
  speed = 0.13,
  opacity = 0.92,
  contrast = 1.3,
  mouseStrength = 0.28,
}: CloudPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const mouseVecRef = useRef(new THREE.Vector2(0.5, 0.5));
  const mouseTargetRef = useRef(new THREE.Vector2(0.5, 0.5));
  const idleMouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const { size, viewport } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uBaseColor: { value: new THREE.Vector3(...parseColor(baseColor)) },
      uCloudColor: { value: new THREE.Vector3(...parseColor(cloudColor)) },
      uHighlightColor: { value: new THREE.Vector3(...parseColor(highlightColor)) },
      uAccentColor: { value: new THREE.Vector3(...parseColor(accentColor)) },
      uOpacity: { value: opacity },
      uDensity: { value: density },
      uSpeed: { value: speed },
      uContrast: { value: contrast },
      uMouseStrength: { value: mouseStrength },
    }),
    [size.width, size.height, baseColor, cloudColor, highlightColor, accentColor, opacity, density, speed, contrast, mouseStrength]
  );

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uResolution.value.set(size.width, size.height);
    }
  }, [size]);

  useFrame((state) => {
    if (!materialRef.current) return;
    if (onFrame) onFrame();
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;

    if (mousePosition.current && mouseActive.current) {
      mouseTargetRef.current.set(mousePosition.current.x, mousePosition.current.y);
    }
    const target = mouseActive.current ? mouseTargetRef.current : idleMouseRef.current;
    mouseVecRef.current.lerp(target, 0.06);
    materialRef.current.uniforms.uMouse.value.copy(mouseVecRef.current);
    materialRef.current.uniforms.uMouseStrength.value = mouseActive.current ? mouseStrength : 0.0;
  });

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

function WebGLContextGuard({ onContextLost }: { onContextLost: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };

    canvas.addEventListener("webglcontextlost", handleLost);
    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
    };
  }, [gl, onContextLost]);

  return null;
}

function BackgroundPortal({ className, children }: { className?: string; children: ReactNode }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const host = document.createElement("div");
    host.dataset.vigilBackground = "true";
    host.style.position = "fixed";
    host.style.top = "0";
    host.style.left = "0";
    host.style.zIndex = "0";
    host.style.pointerEvents = "none";
    host.style.overflow = "hidden";
    host.style.transform = "translateZ(0)";
    if (className) host.className = className;
    document.body.appendChild(host);
    hostRef.current = host;
    setMounted(true);

    const updateSize = () => {
      const width = window.visualViewport?.width ?? window.innerWidth;
      const height = window.visualViewport?.height ?? window.innerHeight;
      host.style.width = `${Math.round(width)}px`;
      host.style.height = `${Math.round(height)}px`;
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    window.addEventListener("orientationchange", updateSize);
    window.visualViewport?.addEventListener("resize", updateSize);

    return () => {
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("orientationchange", updateSize);
      window.visualViewport?.removeEventListener("resize", updateSize);
      host.remove();
      hostRef.current = null;
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (!hostRef.current) return;
    hostRef.current.className = className || "";
  }, [className]);

  if (!mounted || !hostRef.current) return null;
  return createPortal(children, hostRef.current);
}

export interface DynamicDotBackgroundProps {
  baseColor?: string;
  cloudColor?: string;
  highlightColor?: string;
  accentColor?: string;
  density?: number;
  speed?: number;
  opacity?: number;
  contrast?: number;
  mouseStrength?: number;
  className?: string;
}

/**
 * Vigil cloud-style background.
 *
 * WebGL 기반으로 무빙 클라우드와 마우스 반응을 렌더링합니다.
 * Three.js + React Three Fiber 사용
 */
export default function DynamicDotBackground({
  baseColor = "#04060d",
  cloudColor = "#0c1d3a",
  highlightColor = "#3c8aff",
  accentColor = "#0000ff",
  density = 0.66,
  speed = 0.13,
  opacity = 0.92,
  contrast = 1.3,
  mouseStrength = 0.28,
  className,
}: DynamicDotBackgroundProps) {
  const mousePositionRef = useRef({ x: 0.5, y: 0.5 });
  const [isClient, setIsClient] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const mouseActiveRef = useRef(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [dpr, setDpr] = useState(1);
  const lastFrameRef = useRef(0);
  const handleContextLost = useCallback(() => {
    setCanvasKey((prev) => prev + 1);
  }, []);
  const handleFrame = useCallback(() => {
    lastFrameRef.current = performance.now();
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(media.matches);
    update();
    if (media.addEventListener) media.addEventListener("change", update);
    else media.addListener(update);
    return () => {
      if (media.removeEventListener) media.removeEventListener("change", update);
      else media.removeListener(update);
    };
  }, [isClient]);

  useEffect(() => {
    if (!isClient) return;
    const updateDpr = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      setDpr(nextDpr);
    };
    updateDpr();
    window.addEventListener("resize", updateDpr);
    window.addEventListener("orientationchange", updateDpr);
    window.visualViewport?.addEventListener("resize", updateDpr);
    return () => {
      window.removeEventListener("resize", updateDpr);
      window.removeEventListener("orientationchange", updateDpr);
      window.visualViewport?.removeEventListener("resize", updateDpr);
    };
  }, [isClient]);

  useEffect(() => {
    if (!isClient || prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth;
      const y = 1 - e.clientY / window.innerHeight;
      mousePositionRef.current = { x, y };
      mouseActiveRef.current = true;
    };

    const handleMouseLeave = () => {
      mouseActiveRef.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const x = touch.clientX / window.innerWidth;
        const y = 1 - touch.clientY / window.innerHeight;
        mousePositionRef.current = { x, y };
        mouseActiveRef.current = true;
      }
    };

    const handleTouchStart = () => {
      mouseActiveRef.current = true;
    };

    const handleTouchEnd = () => {
      mouseActiveRef.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isClient, prefersReducedMotion]);

  useEffect(() => {
    if (!isClient || prefersReducedMotion) return;
    let resizeTimeout = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        setCanvasKey((prev) => prev + 1);
      }, 120);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);
    return () => {
      window.clearTimeout(resizeTimeout);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [isClient, prefersReducedMotion]);

  useEffect(() => {
    if (!isClient || prefersReducedMotion) return;
    lastFrameRef.current = performance.now();
    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const now = performance.now();
      if (now - lastFrameRef.current > 1200) {
        setCanvasKey((prev) => prev + 1);
        lastFrameRef.current = now;
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isClient, prefersReducedMotion]);

  if (!isClient) return null;

  const content = prefersReducedMotion ? (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: `radial-gradient(circle at 50% 20%, ${highlightColor}22 0%, transparent 55%), ${baseColor}`,
      }}
    />
  ) : (
    <Canvas
      key={canvasKey}
      dpr={dpr}
      frameloop="always"
      gl={{
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      }}
      camera={{ position: [0, 0, 1] }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <WebGLContextGuard onContextLost={handleContextLost} />
      <CloudPlane
        mousePosition={mousePositionRef}
        mouseActive={mouseActiveRef}
        onFrame={handleFrame}
        baseColor={baseColor}
        cloudColor={cloudColor}
        highlightColor={highlightColor}
        accentColor={accentColor}
        density={density}
        speed={speed}
        opacity={opacity}
        contrast={contrast}
        mouseStrength={mouseStrength}
      />
    </Canvas>
  );

  return (
    <BackgroundPortal className={className}>
      {content}
    </BackgroundPortal>
  );
}
