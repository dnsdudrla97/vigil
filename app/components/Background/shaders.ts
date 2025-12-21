/**
 * Vigil cloud-style shader background.
 * Inspired by Base.org motion while shifting to a moody cloud aesthetic.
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
  uniform vec3 uBaseColor;
  uniform vec3 uCloudColor;
  uniform vec3 uHighlightColor;
  uniform vec3 uAccentColor;
  uniform float uOpacity;
  uniform float uDensity;
  uniform float uSpeed;
  uniform float uContrast;
  uniform float uMouseStrength;
  
  varying vec2 vUv;
  
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  
  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      value += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return value;
  }
  
  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * aspect * 2.0;
    float t = uTime * uSpeed;
    vec2 flow = vec2(t * 0.05, -t * 0.035);
    p += flow;
    
    vec2 mouse = (uMouse - 0.5) * aspect * 2.0;
    float distToMouse = length(p - mouse);
    float mouseFalloff = exp(-distToMouse * 2.4) * uMouseStrength;
    p += vec2(-mouse.y, mouse.x) * mouseFalloff * 0.2;
    p += mouse * mouseFalloff * 0.08;
    
    vec2 q = vec2(
      fbm(p * 0.9 + vec2(0.0, t * 0.2)),
      fbm(p * 0.9 + vec2(4.2, 2.4) - t * 0.15)
    );
    vec2 r = vec2(
      fbm(p * 1.6 + q * 1.4 + vec2(1.7, 9.2)),
      fbm(p * 1.6 + q * 1.4 + vec2(8.3, 2.8))
    );
    
    float base = fbm(p * 2.0 + r * 1.4 - t * 0.22);
    float detail = fbm(p * 4.5 + q * 1.7 + vec2(t * 0.35, -t * 0.28));
    float n = mix(base, detail, 0.35);
    float density = smoothstep(0.2 - uDensity * 0.18, 0.95, n);
    density = pow(clamp(density, 0.0, 1.0), uContrast);

    vec2 center = vec2(0.5, 0.5);
    float aspectRatio = uResolution.x / uResolution.y;
    float centerDist = length((uv - center) * aspect);
    float edgeNorm = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
    float edgeNoise = (detail - 0.5) * 0.24;
    float edgeMask = smoothstep(0.35, 1.05, edgeNorm + edgeNoise);
    float edgeBoost = mix(1.0, 1.6, smoothstep(1.0, 0.62, aspectRatio));
    float edgeWeight = mix(0.0, 0.4 * edgeBoost, edgeMask);
    density *= edgeWeight;
    density = max(density - (1.0 - edgeMask) * 0.85, 0.0);
    
    vec3 color = mix(uBaseColor, uCloudColor, density);
    float highlight = pow(density, 2.0) + detail * 0.16;
    color = mix(color, uHighlightColor, highlight);
    float edgeHaze = smoothstep(0.6, 1.0, edgeNorm);
    vec3 edgeColor = mix(uCloudColor, uHighlightColor, 0.7);
    color = mix(color, edgeColor, edgeHaze * 0.7 * edgeBoost);
    float edgeBand = smoothstep(0.82, 2.01, edgeNorm);
    color = mix(color, uHighlightColor, edgeBand * 0.45 * edgeBoost);
    
    float vignette = 0.5 + 0.5 * smoothstep(1.2, 0.2, centerDist);
    vec3 finalColor = mix(uBaseColor, color, uOpacity) * vignette;
    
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
