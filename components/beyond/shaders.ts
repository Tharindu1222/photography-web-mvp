/** GLSL for the Beyond Reality hero. Textures are sRGB; output goes through three's colorspace chunk. */

const noise = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
`;

export const planeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Sky: clouds drift with a two-phase flow cross-fade (offsets never accumulate, so the
 * image edges are never revealed), plus a slow breathing glow around the sun.
 */
export const skyFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uIntro;
  uniform float uHorizon;
  uniform vec2 uSun;
  varying vec2 vUv;
  ${noise}
  void main() {
    vec2 uv = vUv;
    float above = smoothstep(uHorizon - 0.02, uHorizon + 0.12, uv.y);
    vec2 flow = vec2(-0.02, 0.002) * above;
    float phase = uTime * 0.012;
    float p1 = fract(phase);
    float p2 = fract(phase + 0.5);
    vec2 wobble = (vec2(noise(uv * vec2(3.0, 6.0) + uTime * 0.01), noise(uv * vec2(5.0, 3.0) - uTime * 0.008)) - 0.5) * 0.004 * above;
    vec3 c1 = texture2D(uMap, uv + flow * (p1 - 0.5) + wobble).rgb;
    vec3 c2 = texture2D(uMap, uv + flow * (p2 - 0.5) + wobble).rgb;
    vec3 col = mix(c1, c2, abs(p1 - 0.5) * 2.0);

    vec2 aspect = vec2(${(1672 / 941).toFixed(4)}, 1.0);
    float d = distance(uv * aspect, uSun * aspect);
    float glow = exp(-d * 5.5) * (0.16 + 0.05 * sin(uTime * 0.5));
    col += vec3(1.0, 0.55, 0.3) * glow;

    gl_FragColor = vec4(col * uIntro, 1.0);
    #include <colorspace_fragment>
  }
`;

export const waterVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * Water: the reflection photo is mapped onto the horizontal plane so that, from the resting
 * camera, it reads exactly like the original image (v = eye height / (tanHalfFov * distance)).
 * It stays attached to the world, so the camera genuinely travels over it.
 */
export const waterFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uIntro;
  uniform float uCamY;
  uniform float uT;
  uniform float uAspect;
  uniform float uBaseX;
  uniform vec3 uHaze;
  varying vec3 vWorld;
  ${noise}
  void main() {
    float d = max(-vWorld.z, 0.3);
    vec2 uv = vec2(
      0.5 + 0.5 * (vWorld.x - uBaseX) / (uT * d * uAspect),
      uCamY / (uT * d)
    );

    vec2 p = vWorld.xz;
    float n = noise(p * vec2(0.9, 2.4) + vec2(0.0, uTime * 0.35));
    #ifndef LOW_QUALITY
      n += 0.5 * noise(p * vec2(2.2, 5.1) - vec2(uTime * 0.18, uTime * 0.55));
      n /= 1.5;
    #endif
    vec2 ripple = vec2(n - 0.5, (n - 0.5) * 0.35) * 0.02 * clamp(uv.y * 1.4, 0.12, 1.0);

    vec3 col = texture2D(uMap, vec2(uv.x, 1.0 - uv.y) + ripple).rgb;

    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    #ifndef LOW_QUALITY
      float sparkle = pow(noise(p * vec2(3.0, 11.0) + uTime * vec2(0.35, 1.2)), 8.0);
      col += vec3(1.0, 0.72, 0.45) * sparkle * smoothstep(0.08, 0.35, lum) * 1.4;
    #endif

    col = mix(col, uHaze, smoothstep(45.0, 120.0, d) * 0.55);
    float alpha = 1.0 - smoothstep(85.0, 128.0, d);
    gl_FragColor = vec4(col * uIntro, alpha);
    #include <colorspace_fragment>
  }
`;

/**
 * Cut-out layers. Pixels below the waterline (the baked reflection) ripple and shimmer;
 * the subject itself stays still. With uWind > 0 the woman's hair and the trailing edge
 * of the gown get a small masked sway.
 */
export const layerFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uWaterline;
  uniform float uWind;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;

    float below = 1.0 - smoothstep(uWaterline - 0.004, uWaterline + 0.004, uv.y);
    float depth = clamp((uWaterline - uv.y) / 0.12, 0.0, 1.0);
    uv.x += below * depth * (sin(uv.y * 140.0 + uTime * 2.1) * 0.0022 + sin(uv.y * 63.0 - uTime * 1.3) * 0.0014);

    if (uWind > 0.0) {
      float hair = smoothstep(0.76, 0.86, uv.y) * (1.0 - smoothstep(0.5, 0.56, uv.x));
      float hairFall = clamp((0.56 - uv.x) / 0.13, 0.0, 1.0);
      uv += hair * hairFall * vec2(
        sin(uTime * 1.7 + uv.y * 40.0) * 0.0032,
        sin(uTime * 1.3 + uv.x * 30.0) * 0.0018
      ) * uWind;

      float hem = (1.0 - smoothstep(0.38, 0.47, uv.x)) * smoothstep(0.1, 0.2, uv.y) * (1.0 - smoothstep(0.46, 0.54, uv.y));
      float hemFall = clamp((0.47 - uv.x) / 0.22, 0.0, 1.0);
      uv += hem * hemFall * vec2(
        sin(uTime * 1.1 + uv.y * 18.0) * 0.004,
        cos(uTime * 0.9 + uv.x * 14.0) * 0.0028
      ) * uWind;
    }

    vec4 c = texture2D(uMap, uv);
    c.rgb *= mix(1.0, 0.9 + 0.1 * sin(uv.y * 90.0 + uTime * 1.6), below);
    float a = c.a * uOpacity;
    if (a < 0.02) discard;
    gl_FragColor = vec4(c.rgb, a);
    #include <colorspace_fragment>
  }
`;

/** Warm light pouring out of the main portal opening. */
export const glowFragment = /* glsl */ `
  uniform float uIntensity;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - 0.5;
    float d = length(c * vec2(1.7, 1.0));
    float a = exp(-d * d * 14.0) * (1.0 - smoothstep(0.42, 0.5, max(abs(c.x), abs(c.y))));
    float flicker = 0.94 + 0.06 * sin(uTime * 1.7);
    gl_FragColor = vec4(vec3(1.0, 0.6, 0.3), a * uIntensity * flicker);
    #include <colorspace_fragment>
  }
`;

export const particleVertex = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uHeight;
  uniform float uIntro;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float rise = mod(p.y + uTime * (0.08 + aSeed * 0.12), uHeight);
    p.y = 0.15 + rise;
    p.x += sin(uTime * 0.35 + aSeed * 12.0) * 0.35;
    p.z += cos(uTime * 0.27 + aSeed * 7.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(aSize * uPixelRatio * (34.0 / -mv.z), 28.0);
    float fadeY = smoothstep(0.0, 0.6, rise) * (1.0 - smoothstep(uHeight - 1.2, uHeight, rise));
    float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + aSeed * 2.0) + aSeed * 40.0);
    vAlpha = fadeY * twinkle * smoothstep(0.6, 2.5, -mv.z) * uIntro;
  }
`;

export const particleFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a * vAlpha;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;
