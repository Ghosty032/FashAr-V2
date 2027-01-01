"use client";

import { useEffect, useRef } from "react";

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

// Light through moving water: bend the plane with a few sine waves and keep only the bright ridges.
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
void main() {
  vec2 uv = gl_FragCoord.xy / size.y;
  vec2 q = uv * 3.2 + vec2(time * 0.05, 0.0);
  float light = 0.0;
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    q += 0.5 * vec2(sin(q.y * 1.7 + time * 0.5 + n * 1.9), cos(q.x * 1.5 - time * 0.4 + n * 2.3));
    light += pow(1.0 - abs(sin(q.x + q.y * 0.8)), 7.0);
  }
  float depth = clamp(uv.y * 0.9 + uv.x * 0.18, 0.0, 1.0);
  vec3 color = mix(vec3(0.015, 0.06, 0.42), vec3(0.03, 0.36, 0.95), depth);
  color += vec3(0.16, 0.62, 0.78) * light * (0.1 + 0.3 * depth);
  gl_FragColor = vec4(color, 1.0);
}`;

const SCALE = 1 / 3; // The pattern is soft, so a third of the resolution looks the same.
const FRAME_MS = 1000 / 30;

/** Animated water that fills its parent. Falls back to the parent's own background without WebGL. */
export default function Water() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");

    const draw = (ms: number) => {
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, ms / 1000 + 20);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.opacity = "1";
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let visible = true;
    const loop = (ms: number) => {
      if (ms - last >= FRAME_MS) {
        last = ms;
        draw(ms);
      }
      frame = requestAnimationFrame(loop);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      if (still.matches) draw(0);
      else if (visible) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      restart();
    });
    // No point drawing water that has been scrolled away.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    resize.observe(canvas);
    seen.observe(canvas);
    still.addEventListener("change", restart);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      still.removeEventListener("change", restart);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-500" />;
}
