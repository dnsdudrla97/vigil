"use client";

import { useRef, useEffect, useCallback } from "react";

interface MouseTrailOptions {
  width?: number;
  height?: number;
  fadeSpeed?: number;
  brushSize?: number;
}

/**
 * 마우스 트레일 텍스처 생성 훅
 * 2D 캔버스에 마우스 궤적을 그려 Three.js 텍스처로 사용
 */
export function useMouseTrail(options: MouseTrailOptions = {}) {
  const { width = 256, height = 256, fadeSpeed = 0.96, brushSize = 0.05 } = options;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const animationRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0.5, y: 0.5, active: false });

  // Canvas 초기화
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, width, height);
    }
    canvasRef.current = canvas;
    ctxRef.current = ctx;

    // 애니메이션 루프
    const animate = () => {
      const ctx = ctxRef.current;
      const canvas = canvasRef.current;
      if (!ctx || !canvas) return;

      // Fade out existing trail
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - fadeSpeed})`;
      ctx.fillRect(0, 0, width, height);

      // Draw mouse position
      if (mouseRef.current.active) {
        const x = mouseRef.current.x * width;
        const y = (1 - mouseRef.current.y) * height; // Flip Y
        const radius = brushSize * width;

        ctx.globalCompositeOperation = "lighter";
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
        gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.3)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [width, height, fadeSpeed, brushSize]);

  // 마우스 위치 업데이트 함수
  const updateMouse = useCallback((x: number, y: number) => {
    mouseRef.current.x = x;
    mouseRef.current.y = y;
    mouseRef.current.active = true;
  }, []);

  const setActive = useCallback((active: boolean) => {
    mouseRef.current.active = active;
  }, []);

  return {
    canvas: canvasRef,
    updateMouse,
    setActive,
  };
}

/**
 * 마우스 좌표를 정규화된 UV로 변환
 */
export function normalizeMousePosition(
  clientX: number,
  clientY: number,
  element: HTMLElement
): { x: number; y: number } {
  const rect = element.getBoundingClientRect();
  return {
    x: (clientX - rect.left) / rect.width,
    y: 1 - (clientY - rect.top) / rect.height, // Flip Y for shader
  };
}
