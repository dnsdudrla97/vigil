"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { vertexShader, fragmentShader } from "./shaders";
import { useMouseTrail } from "./useMouseTrail";

interface DotGridMeshProps {
  mouseTrailCanvas: React.RefObject<HTMLCanvasElement | null>;
  mousePosition: React.RefObject<{ x: number; y: number }>;
  dotColor?: string;
  bgColor?: string;
  gridSize?: number;
  dotSize?: number;
  opacity?: number;
  mouseRadius?: number;
}

function DotGridMesh({
  mouseTrailCanvas,
  mousePosition,
  dotColor = "#4a90d9",
  bgColor = "#000000",
  gridSize = 28,
  dotSize = 0.08,
  opacity = 0.3,
  mouseRadius = 0.2,
}: DotGridMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const trailTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const { size, viewport } = useThree();

  // Parse colors to RGB
  const parseColor = (hex: string): [number, number, number] => {
    const color = new THREE.Color(hex);
    return [color.r, color.g, color.b];
  };

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseRadius: { value: mouseRadius },
      uMouseTrail: { value: new THREE.Texture() },
      uGridSize: { value: gridSize },
      uDotSize: { value: dotSize },
      uDotColor: { value: new THREE.Vector3(...parseColor(dotColor)) },
      uBgColor: { value: new THREE.Vector3(...parseColor(bgColor)) },
      uOpacity: { value: opacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Update resolution on resize
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uResolution.value.set(size.width, size.height);
    }
  }, [size]);

  // Create and update trail texture
  useEffect(() => {
    if (mouseTrailCanvas.current && !trailTextureRef.current) {
      trailTextureRef.current = new THREE.CanvasTexture(mouseTrailCanvas.current);
      trailTextureRef.current.minFilter = THREE.LinearFilter;
      trailTextureRef.current.magFilter = THREE.LinearFilter;
    }
  }, [mouseTrailCanvas]);

  // Animation frame
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;

      // Update mouse position
      if (mousePosition.current) {
        materialRef.current.uniforms.uMouse.value.set(
          mousePosition.current.x,
          mousePosition.current.y
        );
      }

      // Update trail texture
      if (trailTextureRef.current && mouseTrailCanvas.current) {
        trailTextureRef.current.needsUpdate = true;
        materialRef.current.uniforms.uMouseTrail.value = trailTextureRef.current;
      }
    }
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

export interface DynamicDotBackgroundProps {
  dotColor?: string;
  bgColor?: string;
  gridSize?: number;
  dotSize?: number;
  opacity?: number;
  mouseRadius?: number;
  className?: string;
}

/**
 * Base.org 스타일 동적 도트 배경 컴포넌트
 *
 * WebGL 기반으로 마우스와 상호작용하는 도트 그리드를 렌더링합니다.
 * Three.js + React Three Fiber 사용
 */
export default function DynamicDotBackground({
  dotColor = "#4a90d9",
  bgColor = "#000000",
  gridSize = 20,
  dotSize = 0.03,
  opacity = 0.25,
  mouseRadius = 0.15,
  className,
}: DynamicDotBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePositionRef = useRef({ x: 0.5, y: 0.5 });
  const [isClient, setIsClient] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  const { canvas: mouseTrailCanvas, updateMouse, setActive } = useMouseTrail({
    width: 256,
    height: 256,
    fadeSpeed: 0.94,
    brushSize: 0.08,
  });

  // SSR 방지
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Respect reduced motion and avoid rendering heavy effects when enabled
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

  // Pause the render loop when the tab is hidden
  useEffect(() => {
    if (!isClient) return;
    const handleVisibility = () => setIsPageVisible(document.visibilityState === "visible");
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [isClient]);

  // 마우스 이벤트 핸들러 - window 레벨에서 감지
  useEffect(() => {
    if (!isClient || prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      // 전체 윈도우 기준으로 정규화
      const x = e.clientX / window.innerWidth;
      const y = 1 - e.clientY / window.innerHeight; // Flip Y for shader
      mousePositionRef.current = { x, y };
      updateMouse(x, y);
      setActive(true);
    };

    const handleMouseLeave = () => setActive(false);

    // Touch events
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const x = touch.clientX / window.innerWidth;
        const y = 1 - touch.clientY / window.innerHeight;
        mousePositionRef.current = { x, y };
        updateMouse(x, y);
      }
    };

    const handleTouchStart = () => setActive(true);
    const handleTouchEnd = () => setActive(false);

    // window 레벨에서 이벤트 감지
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
  }, [isClient, prefersReducedMotion, updateMouse, setActive]);

  if (!isClient || prefersReducedMotion) {
    // SSR fallback - 정적 배경
    return (
      <div
        className={className}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: bgColor,
          zIndex: 0,
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      <Canvas
        dpr={Math.min(window.devicePixelRatio, 2)}
        frameloop={isPageVisible ? "always" : "never"}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 1] }}
        style={{ width: "100%", height: "100%" }}
      >
        <DotGridMesh
          mouseTrailCanvas={mouseTrailCanvas}
          mousePosition={mousePositionRef}
          dotColor={dotColor}
          bgColor={bgColor}
          gridSize={gridSize}
          dotSize={dotSize}
          opacity={opacity}
          mouseRadius={mouseRadius}
        />
      </Canvas>
    </div>
  );
}
