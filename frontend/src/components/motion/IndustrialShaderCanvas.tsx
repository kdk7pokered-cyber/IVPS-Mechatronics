import React, { useEffect, useRef } from 'react';

interface IndustrialShaderCanvasProps {
  className?: string;
  intensity?: number;
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_intensity;

// Fast 2D hash & value noise for brushed-metal + volumetric caustic field
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.05;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 m = vec2((u_mouse.x - 0.5) * aspect, (1.0 - u_mouse.y) - 0.5);

  float t = u_time * 0.16;

  // Domain-warped metallic field
  vec2 q = vec2(fbm(p * 2.1 + vec2(t, t * 0.6)), fbm(p * 2.1 + vec2(-t * 0.5, 1.7)));
  float field = fbm(p * 2.4 + 1.35 * q + vec2(0.0, -t * 0.35));

  // Anisotropic brushed-titanium horizontal micro-reflection
  float brush = noise(vec2(p.x * 4.0 + t * 0.4, p.y * 140.0));
  float aniso = smoothstep(0.35, 0.85, brush) * 0.055;

  // Interactive pointer specular reflection
  float distToMouse = length(p - m);
  float mouseGlow = exp(-distToMouse * 3.1) * 0.42;
  float mouseRing = exp(-abs(distToMouse - 0.22) * 18.0) * 0.10;

  // Precision laser scanline sweep
  float scanY = fract(u_time * 0.085);
  float scanDist = abs(uv.y - scanY);
  float scanBeam = exp(-scanDist * 45.0) * 0.22;

  // Fine blueprint coordinate grid illuminated by field & mouse
  vec2 gridUv = p * 12.0;
  vec2 grid = abs(fract(gridUv - 0.5) - 0.5) / fwidth(gridUv);
  float line = 1.0 - min(min(grid.x, grid.y), 1.0);
  float gridMask = line * (0.06 + mouseGlow * 0.32 + scanBeam * 0.45);

  // Palette: Deep Midnight Navy -> Cobalt -> Electric Cyan
  vec3 navyDeep = vec3(0.024, 0.051, 0.102);   // #060D1A
  vec3 navyMid  = vec3(0.043, 0.082, 0.157);   // #0B1528
  vec3 cobalt   = vec3(0.114, 0.306, 0.847);   // #1D4ED8
  vec3 cyan     = vec3(0.220, 0.741, 0.973);   // #38BDF8

  vec3 col = mix(navyDeep, navyMid, smoothstep(0.2, 0.8, field));
  col += cobalt * smoothstep(0.42, 0.92, field) * 0.38 * u_intensity;
  col += cyan * pow(smoothstep(0.58, 0.98, field), 2.0) * 0.24 * u_intensity;
  col += mix(cobalt, cyan, 0.65) * (mouseGlow + mouseRing) * u_intensity;
  col += cyan * scanBeam * u_intensity;
  col += cyan * gridMask * u_intensity;
  col += vec3(0.65, 0.82, 1.0) * aniso * (0.4 + mouseGlow);

  // Subtle vignette for depth
  float vig = 1.0 - dot(p * 0.75, p * 0.75);
  col *= clamp(vig, 0.45, 1.0);

  outColor = vec4(col, 1.0);
}
`;

export const IndustrialShaderCanvas: React.FC<IndustrialShaderCanvasProps> = ({
  className = '',
  intensity = 1.0
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power'
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const intLoc = gl.getUniformLocation(program, 'u_intensity');

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const targetMouse = { x: 0.62, y: 0.38 };
    const smoothMouse = { x: 0.62, y: 0.38 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        targetMouse.x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        targetMouse.y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;

      resize();
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.06;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.06;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(timeLoc, (now - start) * 0.001);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform2f(mouseLoc, smoothMouse.x, smoothMouse.y);
      gl.uniform1f(intLoc, intensity);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};
