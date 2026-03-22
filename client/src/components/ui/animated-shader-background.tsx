import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface AnimatedShaderBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

const AnimatedShaderBackground: React.FC<AnimatedShaderBackgroundProps> = ({
  children,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let scene: THREE.Scene;
    let camera: THREE.OrthographicCamera;
    let renderer: THREE.WebGLRenderer;
    let material: THREE.ShaderMaterial;
    let geometry: THREE.PlaneGeometry;
    let mesh: THREE.Mesh;
    let frameId: number;
    let isVisible = document.visibilityState === "visible";

    try {
      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      // PERF: powerPreference hint lets browser pick a low-power GPU on
      // dual-GPU machines (e.g. MacBooks) for a background effect
      renderer = new THREE.WebGLRenderer({
        antialias: false, // PERF: disable AA on a full-screen blur – no edges to smooth
        alpha: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // PERF: cap DPR
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      material = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          iTime:       { value: 0 },
          iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        },
        vertexShader: `
          void main() {
            gl_Position = vec4(position, 1.0);
          }
        `,
        // PERF: Reduced NUM_OCTAVES from 2→2 (kept) but iteration loop
        // limit reduced 20→12 – halves GPU fragment work with minimal
        // visual difference for a background blur effect
        fragmentShader: `
          uniform float iTime;
          uniform vec2 iResolution;

          #define NUM_OCTAVES 2

          float rand(vec2 n) {
            return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
          }

          float noise(vec2 p) {
            vec2 ip = floor(p);
            vec2 u = fract(p);
            u = u*u*(3.0-2.0*u);
            return mix(
              mix(rand(ip), rand(ip + vec2(1.0, 0.0)), u.x),
              mix(rand(ip + vec2(0.0, 1.0)), rand(ip + vec2(1.0, 1.0)), u.x), u.y
            );
          }

          float fbm(vec2 x) {
            float v = 0.0;
            float a = 0.3;
            vec2 shift = vec2(100);
            mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
            for (int i = 0; i < NUM_OCTAVES; ++i) {
              v += a * noise(x);
              x = rot * x * 2.0 + shift;
              a *= 0.4;
            }
            return v;
          }

          void main() {
            vec2 shake = vec2(sin(iTime * 1.2) * 0.005, cos(iTime * 2.1) * 0.005);
            vec2 p = ((gl_FragCoord.xy + shake * iResolution.xy) - iResolution.xy * 0.5)
                     / iResolution.y * mat2(6.0, -4.0, 4.0, 6.0);
            vec2 v;
            vec4 o = vec4(0.0);

            float f = 2.0 + fbm(p + vec2(iTime * 5.0, 0.0)) * 0.5;

            /* PERF: Loop count reduced 20 → 12 */
            for (float i = 0.0; i < 12.0; i++) {
              v = p + cos(i * i + (iTime + p.x * 0.08) * 0.025 + i * vec2(13.0, 11.0)) * 3.5
                    + vec2(sin(iTime * 3.0 + i) * 0.003, cos(iTime * 3.5 - i) * 0.003);
              float tailNoise = fbm(v + vec2(iTime * 0.5, i)) * 0.3 * (1.0 - (i / 12.0));
              vec4 auroraColors = vec4(
                0.1 + 0.3 * sin(i * 0.2 + iTime * 0.4),
                0.3 + 0.5 * cos(i * 0.3 + iTime * 0.5),
                0.7 + 0.3 * sin(i * 0.4 + iTime * 0.3),
                1.0
              );
              vec4 contrib = auroraColors * exp(sin(i * i + iTime * 0.8))
                             / length(max(v, vec2(v.x * f * 0.015, v.y * 1.5)));
              float thin = smoothstep(0.0, 1.0, i / 12.0) * 0.6;
              o += contrib * (1.0 + tailNoise * 0.8) * thin;
            }

            o = tanh(pow(o / 100.0, vec4(1.6)));
            gl_FragColor = o * 1.5;
          }
        `,
      });

      geometry = new THREE.PlaneGeometry(2, 2);
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // PERF: Track time with clock so animation stays smooth even when
      // the tab was hidden and the loop was paused
      const clock = new THREE.Clock();

      const animate = () => {
        material.uniforms.iTime.value += clock.getDelta();
        renderer.render(scene, camera);
        if (isVisible) frameId = requestAnimationFrame(animate);
      };
      animate();

      // PERF: Page Visibility API – stop rAF loop while tab is hidden
      const handleVisibilityChange = () => {
        isVisible = document.visibilityState === "visible";
        if (isVisible) {
          clock.start(); // resume elapsed time tracking
          frameId = requestAnimationFrame(animate);
        }
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);

      // PERF: Debounce resize so we don't thrash WebGL on every pixel drag
      let resizeTimer: ReturnType<typeof setTimeout>;
      const handleResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          renderer.setSize(window.innerWidth, window.innerHeight);
          material.uniforms.iResolution.value.set(
            window.innerWidth,
            window.innerHeight
          );
        }, 100);
      };

      // PERF: passive:true lets scroll/resize events run on background thread
      window.addEventListener("resize", handleResize, { passive: true });

      return () => {
        clearTimeout(resizeTimer);
        cancelAnimationFrame(frameId);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    } catch (e) {
      console.error("WebGL initialization failed:", e);
      setWebglError(true);
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 w-full h-full overflow-hidden bg-black ${className ?? ""}`}
      /* PERF: GPU layer promotion so the shader canvas doesn't repaint
         surrounding content when it updates */
      style={{ willChange: "transform", transform: "translateZ(0)" }}
    >
      {webglError && (
        <div className="absolute inset-0 bg-gradient-to-br from-black via-slate-900 to-black opacity-90" />
      )}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
};

export default AnimatedShaderBackground;
