import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { sampleAudioLevel } from "@/lib/voice/audio-level";
import type { OrbDisplayMode, PresenceState } from "@/lib/companion/types";

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform float u_level;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_accent;
uniform float u_speed;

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
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (v_uv - 0.5) * 2.25;
  float r = length(uv);
  float angle = atan(uv.y, uv.x);
  float t = u_time * u_speed;

  // Radial plasma displacement driven by live audio level
  float wobble = fbm(vec2(cos(angle) * 1.4 + t * 0.45, sin(angle) * 1.4 - t * 0.35));
  float pulse = 0.72 + u_level * 0.14 + (wobble - 0.5) * (0.09 + u_level * 0.16);

  // Outer atmospheric halo
  float halo = exp(-max(0.0, r - pulse * 0.78) * 3.8) * (0.38 + u_level * 0.32);

  // Inner neural filaments using warped FBM
  vec2 q = uv * (1.8 - u_level * 0.25);
  float f1 = fbm(q + vec2(t * 0.35, -t * 0.28));
  float f2 = fbm(q * 1.6 - vec2(t * 0.22, t * 0.42) + f1 * 1.8);
  float web = pow(abs(sin(f2 * 10.0 + angle * 2.0 - t * 1.3)), 6.0);

  // Rotating orbital scan arcs
  float ring1 = smoothstep(0.025, 0.0, abs(r - (pulse + 0.08))) * smoothstep(0.1, 0.9, sin(angle * 3.0 + t * 1.8));
  float ring2 = smoothstep(0.018, 0.0, abs(r - (pulse + 0.17))) * smoothstep(0.35, 1.0, sin(angle * 2.0 - t * 1.1));

  // Core sphere mask
  float sphere = smoothstep(pulse + 0.02, pulse - 0.03, r);
  float fresnel = pow(clamp(r / max(pulse, 0.001), 0.0, 1.0), 2.4);
  float coreGlow = exp(-r * r * 2.2) * (0.7 + u_level * 0.4);

  vec3 innerColor = mix(u_colorA, u_colorB, f2);
  innerColor += u_accent * web * (0.55 + u_level * 0.65);
  innerColor += u_accent * fresnel * 0.65;
  innerColor += vec3(0.95, 0.98, 1.0) * coreGlow * 0.35;

  vec3 col = innerColor * sphere;
  col += mix(u_colorB, u_accent, 0.5) * halo;
  col += u_accent * (ring1 * 0.75 + ring2 * 0.5);

  float alpha = clamp(sphere + halo * 0.9 + ring1 + ring2, 0.0, 1.0);
  // True premultiplied alpha so transparent Electron windows never render halos or white squares
  col = clamp(col, vec3(0.0), vec3(alpha));
  outColor = vec4(col, alpha);
}`;

const STATE_PALETTE: Record<
  OrbDisplayMode,
  { a: [number, number, number]; b: [number, number, number]; accent: [number, number, number]; speed: number }
> = {
  idle: {
    a: [0.07, 0.18, 0.38],
    b: [0.16, 0.48, 0.88],
    accent: [0.46, 0.78, 1.0],
    speed: 0.48,
  },
  listening: {
    a: [0.04, 0.32, 0.42],
    b: [0.08, 0.74, 0.92],
    accent: [0.58, 0.96, 1.0],
    speed: 0.95,
  },
  thinking: {
    a: [0.19, 0.12, 0.44],
    b: [0.46, 0.34, 0.95],
    accent: [0.76, 0.68, 1.0],
    speed: 1.45,
  },
  speaking: {
    a: [0.06, 0.36, 0.56],
    b: [0.18, 0.82, 0.98],
    accent: [0.82, 0.98, 1.0],
    speed: 1.25,
  },
  mission: {
    a: [0.04, 0.28, 0.26],
    b: [0.09, 0.72, 0.58],
    accent: [0.48, 0.98, 0.82],
    speed: 1.15,
  },
  alert: {
    a: [0.36, 0.18, 0.04],
    b: [0.88, 0.54, 0.12],
    accent: [1.0, 0.84, 0.42],
    speed: 1.35,
  },
};

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function drawFallbackCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  level: number,
  state: OrbDisplayMode,
) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const baseR = Math.min(w, h) * 0.31;
  const r = baseR * (1 + level * 0.16);
  const p = STATE_PALETTE[state];
  const rgb = (c: [number, number, number], a: number) =>
    `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`;

  const halo = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r * 1.45);
  halo.addColorStop(0, rgb(p.accent, 0.85));
  halo.addColorStop(0.45, rgb(p.b, 0.55));
  halo.addColorStop(0.75, rgb(p.a, 0.2));
  halo.addColorStop(1, rgb(p.a, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * p.speed * 0.8);
  ctx.strokeStyle = rgb(p.accent, 0.72);
  ctx.lineWidth = Math.max(1.2, w * 0.012);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.12, 0, Math.PI * 0.8);
  ctx.stroke();
  ctx.rotate(-t * p.speed * 1.45);
  ctx.strokeStyle = rgb(p.b, 0.5);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.24, Math.PI * 0.3, Math.PI * 1.1);
  ctx.stroke();
  ctx.restore();
}

export function NeuralOrb({
  state = "idle",
  mode,
  size = "md",
  showHudRings = false,
  audioReactive = true,
  className,
}: {
  state?: PresenceState;
  mode?: OrbDisplayMode;
  size?: "sm" | "md" | "lg" | "hud";
  showHudRings?: boolean;
  audioReactive?: boolean;
  className?: string;
}) {
  const effectiveMode: OrbDisplayMode = mode ?? state;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<OrbDisplayMode>(effectiveMode);
  const audioReactiveRef = useRef<boolean>(audioReactive);
  modeRef.current = effectiveMode;
  audioReactiveRef.current = audioReactive;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(48, Math.round((rect.width || 96) * dpr));
    const height = Math.max(48, Math.round((rect.height || 96) * dpr));
    canvas.width = width;
    canvas.height = height;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        preserveDrawingBuffer: false,
      });
    } catch {
      gl = null;
    }

    const startFallback = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return () => {};
      let fallbackRaf = 0;
      const start = performance.now();
      const renderFallback = (now: number) => {
        const current = modeRef.current;
        const audioState: PresenceState =
          current === "mission" || current === "alert" ? "idle" : current;
        const t = (now - start) * 0.001;
        const autonomousLevel =
          current === "alert"
            ? 0.24 + Math.sin(t * 2.8) * 0.14 + Math.sin(t * 5.2) * 0.05
            : 0.14 + Math.sin(t * 1.15) * 0.08 + Math.sin(t * 2.35 + 0.8) * 0.04;
        const level = reduced
          ? 0.08
          : audioReactiveRef.current
            ? sampleAudioLevel(audioState)
            : autonomousLevel;
        drawFallbackCanvas(ctx, width, height, t, level, current);
        if (!reduced) fallbackRaf = requestAnimationFrame(renderFallback);
      };
      fallbackRaf = requestAnimationFrame(renderFallback);
      return () => cancelAnimationFrame(fallbackRaf);
    };

    if (!gl) {
      return startFallback();
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "u_time");
    const uLevel = gl.getUniformLocation(program, "u_level");
    const uColorA = gl.getUniformLocation(program, "u_colorA");
    const uColorB = gl.getUniformLocation(program, "u_colorB");
    const uAccent = gl.getUniformLocation(program, "u_accent");
    const uSpeed = gl.getUniformLocation(program, "u_speed");

    gl.useProgram(program);
    gl.viewport(0, 0, width, height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let raf = 0;
    let smoothedLevel = 0.08;
    let stopFallback: (() => void) | null = null;
    const start = performance.now();

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(raf);
      stopFallback = startFallback();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const frame = (now: number) => {
      const current = modeRef.current;
      const audioState: PresenceState =
        current === "mission" || current === "alert" ? "idle" : current;
      const palette = STATE_PALETTE[current];
      const t = (now - start) * 0.001;
      const autonomousLevel =
        current === "alert"
          ? 0.26 + Math.sin(t * 2.9) * 0.14 + Math.cos(t * 4.4) * 0.06
          : 0.16 + Math.sin(t * 1.05) * 0.09 + Math.cos(t * 2.15 + 0.6) * 0.05;
      const targetLevel = reduced
        ? 0.08
        : audioReactiveRef.current
          ? sampleAudioLevel(audioState)
          : autonomousLevel;
      smoothedLevel += (targetLevel - smoothedLevel) * 0.16;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uLevel, smoothedLevel);
      gl.uniform3f(uColorA, palette.a[0], palette.a[1], palette.a[2]);
      gl.uniform3f(uColorB, palette.b[0], palette.b[1], palette.b[2]);
      gl.uniform3f(uAccent, palette.accent[0], palette.accent[1], palette.accent[2]);
      gl.uniform1f(
        uSpeed,
        reduced ? 0.15 : audioReactiveRef.current ? palette.speed : Math.max(palette.speed, 0.78),
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reduced) raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stopFallback?.();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [size]);

  const sizeClass =
    size === "sm"
      ? "size-12"
      : size === "lg"
        ? "size-20"
        : size === "hud"
          ? "size-48 sm:size-60"
          : "size-[4.75rem]";

  const rings = showHudRings || size === "hud";

  const ringColor =
    effectiveMode === "mission"
      ? "text-emerald-300/45"
      : effectiveMode === "alert"
        ? "text-amber-300/55"
        : effectiveMode === "thinking"
          ? "text-violet-300/45"
          : "text-sky-300/40";

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", sizeClass, className)}
      data-state={effectiveMode}
      role="img"
      aria-label={`Chief neural orb (${effectiveMode})`}
    >
      {rings && (
        <svg
          viewBox="0 0 200 200"
          className={cn("pointer-events-none absolute inset-[-14%] size-[128%] transition-colors duration-300", ringColor)}
          aria-hidden="true"
        >
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="3 7"
            className="origin-center animate-[spin_28s_linear_infinite]"
          />
          <circle
            cx="100"
            cy="100"
            r="83"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="48 24 14 28"
            className="origin-center opacity-70 animate-[spin_16s_linear_infinite_reverse]"
          />
          <circle
            cx="100"
            cy="100"
            r="74"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="2 10"
            className="origin-center opacity-50 animate-[spin_22s_linear_infinite]"
          />
        </svg>
      )}
      <canvas ref={canvasRef} className="relative size-full" />
    </div>
  );
}
