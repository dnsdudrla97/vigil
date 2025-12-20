/**
 * Base.org 스타일 도트 그리드 쉐이더
 * Codrops 튜토리얼 참고: https://tympanus.net/codrops/2024/10/31/how-to-code-a-subtle-shader-background-effect-with-react-three-fiber/
 */

export const vertexShader = /* glsl */ `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  precision highp float;
  
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uMouseRadius;
  uniform sampler2D uMouseTrail;
  uniform float uGridSize;
  uniform float uDotSize;
  uniform vec3 uDotColor;
  uniform vec3 uBgColor;
  uniform float uOpacity;
  
  varying vec2 vUv;
  
  // SDF for circle
  float sdCircle(vec2 p, float r) {
    return length(p) - r;
  }
  
  // Smooth step edge anti-aliasing
  float aastep(float threshold, float value) {
    float afwidth = length(vec2(dFdx(value), dFdy(value))) * 0.70710678118654752;
    return smoothstep(threshold - afwidth, threshold + afwidth, value);
  }
  
  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
    
    // Grid cell coordinates
    vec2 gridUV = uv * uGridSize * aspect;
    vec2 cellUV = fract(gridUV) - 0.5;
    vec2 cellId = floor(gridUV);
    
    // Sample mouse trail texture for interaction
    float trail = texture2D(uMouseTrail, uv).r;
    
    // Calculate distance from mouse position
    vec2 mouseUV = uMouse;
    float mouseDist = length((uv - mouseUV) * aspect);
    float mouseInfluence = smoothstep(uMouseRadius, 0.0, mouseDist);
    
    // Combine trail and direct mouse influence
    float influence = max(trail * 0.8, mouseInfluence);
    
    // Dynamic dot size based on interaction - 마우스 근처에서 작아짐
    float baseDotSize = uDotSize;
    float dotSize = baseDotSize * (1.0 - influence * 0.7);
    
    // Draw dot using SDF
    float d = sdCircle(cellUV, dotSize);
    float dot = 1.0 - aastep(0.0, d);
    
    // Apply opacity variation based on position and interaction - 마우스 근처에서 투명해짐
    float baseOpacity = uOpacity;
    float opacity = baseOpacity * (1.0 - influence * 0.8);
    
    // Subtle animation
    float wave = sin(cellId.x * 0.5 + cellId.y * 0.3 + uTime * 0.5) * 0.5 + 0.5;
    opacity *= 0.8 + wave * 0.2;
    
    // Color mixing
    vec3 color = mix(uBgColor, uDotColor, dot * opacity);
    
    // Radial gradient mask (fade edges)
    vec2 center = uv - 0.5;
    float radialMask = 1.0 - smoothstep(0.3, 0.8, length(center * aspect));
    
    // Top-to-bottom gradient
    float verticalMask = smoothstep(0.0, 0.3, uv.y) * smoothstep(1.0, 0.7, uv.y);
    
    // Combined mask
    float mask = radialMask * verticalMask;
    
    // Final color with mask
    vec3 finalColor = mix(uBgColor, color, mask);
    
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// Simpler stripe pattern variant (Base.org secondary style)
export const stripeFragmentShader = /* glsl */ `
  precision highp float;
  
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uStripeWidth;
  uniform float uStripeSpacing;
  uniform vec3 uStripeColor;
  uniform vec3 uBgColor;
  uniform float uOpacity;
  
  varying vec2 vUv;
  
  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
    
    // Vertical stripes
    float stripePattern = mod(uv.x * uResolution.x / uStripeSpacing, 1.0);
    float stripe = step(stripePattern, uStripeWidth);
    
    // Mouse interaction
    vec2 mouseUV = uMouse;
    float mouseDist = length((uv - mouseUV) * aspect);
    float mouseInfluence = smoothstep(0.3, 0.0, mouseDist);
    
    // Distort stripes near mouse
    float distortedX = uv.x + sin(uv.y * 20.0 + uTime) * mouseInfluence * 0.02;
    stripePattern = mod(distortedX * uResolution.x / uStripeSpacing, 1.0);
    stripe = step(stripePattern, uStripeWidth + mouseInfluence * 0.1);
    
    // Apply opacity
    float opacity = uOpacity * (0.5 + mouseInfluence * 0.5);
    
    // Vertical fade
    float verticalMask = smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.8, uv.y);
    
    vec3 color = mix(uBgColor, uStripeColor, stripe * opacity * verticalMask);
    
    gl_FragColor = vec4(color, 1.0);
  }
`;
