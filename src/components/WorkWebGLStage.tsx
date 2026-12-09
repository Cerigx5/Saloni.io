import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ProjectItem } from '../data/portfolio';

interface WorkWebGLStageProps {
  projects: ProjectItem[];
  activeIndex: number;
  transitionProgress: number; // 0 = settled on activeIndex, >0 = dissolving toward next
  nextIndex: number;
  frameRef: React.RefObject<HTMLDivElement>;
}

/**
 * Renders the Selected Work project showcase inside Three.js with:
 * 1) Interactive water-ripple disturbance on pointer hover
 * 2) Ink & glyph-shatter dissolve transitions between projects (matching video 00:08–00:15)
 */
export const WorkWebGLStage: React.FC<WorkWebGLStageProps> = ({
  projects,
  activeIndex,
  transitionProgress,
  nextIndex,
  frameRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    activeIndex,
    nextIndex,
    transitionProgress,
    pointerX: 0.5,
    pointerY: 0.5,
    hoverImpulse: 0,
    lastPointerX: 0.5,
    lastPointerY: 0.5,
  });

  stateRef.current.activeIndex = activeIndex;
  stateRef.current.nextIndex = nextIndex;
  stateRef.current.transitionProgress = transitionProgress;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
    camera.position.z = 1;

    // Create glyph atlas texture for the ink/code-glyph shatter transition
    const glyphCanvas = document.createElement('canvas');
    glyphCanvas.width = 512;
    glyphCanvas.height = 64;
    const gctx = glyphCanvas.getContext('2d')!;
    gctx.fillStyle = '#000000';
    gctx.fillRect(0, 0, 512, 64);
    gctx.fillStyle = '#ffffff';
    gctx.font = '600 40px monospace';
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    const glyphs = ['0', '1', '{', '}', '/', ':', '*', '#'];
    glyphs.forEach((ch, idx) => {
      gctx.fillText(ch, idx * 64 + 32, 34);
    });
    const glyphAtlas = new THREE.CanvasTexture(glyphCanvas);
    glyphAtlas.minFilter = THREE.LinearFilter;
    glyphAtlas.magFilter = THREE.LinearFilter;

    // Build fallback textures immediately and load real images asynchronously
    const makeFallbackTexture = (proj: ProjectItem, idx: number) => {
      const c = document.createElement('canvas');
      c.width = 960;
      c.height = 600;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#141416';
      ctx.fillRect(0, 0, c.width, c.height);

      const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
      grad.addColorStop(0, proj.accentColor);
      grad.addColorStop(1, '#111111');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      for (let x = 60; x < c.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, c.height);
        ctx.stroke();
      }
      for (let y = 60; y < c.height; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(c.width, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#E9E9E6';
      ctx.font = '500 54px sans-serif';
      ctx.fillText(proj.title, 64, 120);
      ctx.font = '400 20px monospace';
      ctx.fillStyle = 'rgba(233,233,230,0.75)';
      ctx.fillText(`0${idx + 1} // ${proj.role}`, 64, 162);

      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    // Custom Playground live procedural canvas texture
    const makePlaygroundTexture = () => {
      const c = document.createElement('canvas');
      c.width = 960;
      c.height = 600;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 0, 960, 600);
      const colors = ['#E9E9E6', '#3B66F5', '#D97736', '#2E9168', '#C84B31'];
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 8; col++) {
          const x = col * 120;
          const y = row * 120;
          ctx.fillStyle = colors[(row * 3 + col) % colors.length];
          ctx.beginPath();
          if ((row + col) % 3 === 0) {
            ctx.arc(x + 60, y + 60, 44, 0, Math.PI * 2);
          } else if ((row + col) % 3 === 1) {
            ctx.rect(x + 14, y + 14, 92, 92);
          } else {
            ctx.moveTo(x + 14, y + 106);
            ctx.lineTo(x + 106, y + 106);
            ctx.lineTo(x + 60, y + 14);
            ctx.closePath();
          }
          ctx.fill();
        }
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };

    const textures: THREE.Texture[] = projects.map((proj, idx) =>
      proj.isPlayground ? makePlaygroundTexture() : makeFallbackTexture(proj, idx)
    );

    const loader = new THREE.TextureLoader();
    projects.forEach((proj, idx) => {
      if (proj.isPlayground) return;
      loader.load(proj.image, (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.minFilter = THREE.LinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        textures[idx] = loaded;
      });
    });

    const uniforms = {
      uTexA: { value: textures[0] },
      uTexB: { value: textures[0] },
      uGlyphs: { value: glyphAtlas },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uRipple: { value: 0 },
      uPlaneSize: { value: new THREE.Vector2(640, 400) },
    };

    const material = new THREE.ShaderMaterial({
      transparent: true,
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform sampler2D uGlyphs;
        uniform float uMix;
        uniform float uTime;
        uniform vec2 uPointer;
        uniform float uRipple;
        uniform vec2 uPlaneSize;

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

        float sdRoundRect(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + r;
          return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
        }

        void main() {
          // Rounded corners matching CSS 8px
          vec2 px = (vUv - 0.5) * uPlaneSize;
          float dRect = sdRoundRect(px, uPlaneSize * 0.5, 8.0);
          float rectMask = 1.0 - smoothstep(-1.0, 1.0, dRect);
          if (rectMask <= 0.001) discard;

          // Interactive water ripple around pointer
          vec2 diff = vUv - uPointer;
          diff.x *= uPlaneSize.x / max(1.0, uPlaneSize.y);
          float dist = length(diff);
          float wave = sin(dist * 34.0 - uTime * 8.5) * exp(-dist * 5.2) * uRipple;
          vec2 rippleUv = vUv + normalize(diff + 0.0001) * wave * 0.022;

          // Ink & glyph shatter transition
          float m = clamp(uMix, 0.0, 1.0);
          float bell = sin(m * 3.14159265);
          float n1 = noise(vUv * 7.0 + vec2(uTime * 0.35, -uTime * 0.2));
          float n2 = noise(vUv * 18.0 - vec2(uTime * 0.25, uTime * 0.3));
          vec2 shatterOffset = vec2(n1 - 0.5, n2 - 0.5) * bell * 0.16;

          vec4 colA = texture2D(uTexA, clamp(rippleUv + shatterOffset * m, 0.002, 0.998));
          vec4 colB = texture2D(uTexB, clamp(rippleUv - shatterOffset * (1.0 - m), 0.002, 0.998));
          vec3 baseCol = mix(colA.rgb, colB.rgb, smoothstep(0.15, 0.85, m));

          // Code-glyph & smoky ink overlay at mid-transition
          vec2 cellCount = vec2(32.0, 20.0);
          vec2 cellId = floor(vUv * cellCount);
          vec2 cellUv = fract(vUv * cellCount);
          float gIdx = floor(hash(cellId + floor(uTime * 6.0)) * 8.0);
          vec2 atlasUv = vec2((gIdx + cellUv.x) / 8.0, cellUv.y);
          float glyphVal = texture2D(uGlyphs, atlasUv).r;

          float dissolveField = smoothstep(0.25, 0.85, n1 * 0.65 + n2 * 0.35);
          float inkCloud = bell * dissolveField;
          vec3 inkColor = vec3(0.067, 0.067, 0.067);
          vec3 paperColor = vec3(0.914, 0.914, 0.902);

          vec3 finalCol = mix(baseCol, inkColor, inkCloud * 0.82);
          finalCol = mix(finalCol, paperColor, bell * glyphVal * dissolveField * 0.7);

          gl_FragColor = vec4(finalCol, rectMask);
        }
      `,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    scene.add(mesh);

    const syncGeometry = () => {
      const stageRect = canvas.parentElement?.getBoundingClientRect();
      const frameRect = frameRef.current?.getBoundingClientRect();
      if (!stageRect || !frameRect || stageRect.width === 0 || stageRect.height === 0) return;

      renderer.setSize(stageRect.width, stageRect.height, false);
      camera.left = 0;
      camera.right = stageRect.width;
      camera.top = stageRect.height;
      camera.bottom = 0;
      camera.updateProjectionMatrix();

      const w = frameRect.width;
      const h = frameRect.height;
      const cx = frameRect.left - stageRect.left + w * 0.5;
      const cy = stageRect.height - (frameRect.top - stageRect.top + h * 0.5);

      mesh.scale.set(w, h, 1);
      mesh.position.set(cx, cy, 0);
      uniforms.uPlaneSize.value.set(w, h);
    };

    const onPointerMove = (e: PointerEvent) => {
      const frameRect = frameRef.current?.getBoundingClientRect();
      if (!frameRect) return;
      if (
        e.clientX >= frameRect.left &&
        e.clientX <= frameRect.right &&
        e.clientY >= frameRect.top &&
        e.clientY <= frameRect.bottom
      ) {
        const nx = (e.clientX - frameRect.left) / frameRect.width;
        const ny = 1 - (e.clientY - frameRect.top) / frameRect.height;
        const dist = Math.hypot(nx - stateRef.current.lastPointerX, ny - stateRef.current.lastPointerY);
        stateRef.current.lastPointerX = nx;
        stateRef.current.lastPointerY = ny;
        stateRef.current.pointerX = nx;
        stateRef.current.pointerY = ny;
        stateRef.current.hoverImpulse = Math.min(1.4, stateRef.current.hoverImpulse + dist * 6.5 + 0.14);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', syncGeometry);

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      syncGeometry();
      const dt = clock.getDelta();
      uniforms.uTime.value += dt;

      const s = stateRef.current;
      s.hoverImpulse = Math.max(0, s.hoverImpulse - dt * 1.45);
      uniforms.uRipple.value += (s.hoverImpulse - uniforms.uRipple.value) * 0.16;
      uniforms.uPointer.value.lerp(new THREE.Vector2(s.pointerX, s.pointerY), 0.18);

      uniforms.uTexA.value = textures[s.activeIndex] || textures[0];
      uniforms.uTexB.value = textures[s.nextIndex] || textures[s.activeIndex] || textures[0];
      uniforms.uMix.value = s.transitionProgress;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', syncGeometry);
      renderer.dispose();
      glyphAtlas.dispose();
      material.dispose();
    };
  }, [projects, frameRef]);

  return <canvas ref={canvasRef} className="w-gl-canvas" aria-hidden="true" />;
};
