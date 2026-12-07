import { useEffect, useRef } from 'react';

const CELL_SIZE = 45;
const CURSOR_RADIUS = 90;

const HeroBackground = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;
    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      active: 0,
      targetActive: 0,
      speed: 0,
      lastX: -9999,
      lastY: -9999,
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width || window.innerWidth));
      height = Math.max(1, Math.floor(rect.height || window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now) => {
      const time = prefersReducedMotion ? 0 : (now - startTime) * 0.001;

      // Smoothly interpolate pointer state
      pointer.active += (pointer.targetActive - pointer.active) * 0.08;
      if (pointer.targetActive > 0) {
        if (pointer.x < -5000) {
          pointer.x = pointer.targetX;
          pointer.y = pointer.targetY;
        } else {
          pointer.x += (pointer.targetX - pointer.x) * 0.16;
          pointer.y += (pointer.targetY - pointer.y) * 0.16;
        }
      }
      pointer.speed *= 0.9;

      ctx.clearRect(0, 0, width, height);

      // Anchor grid alignment to center horizontally and document scroll vertically
      const containerTop = container.getBoundingClientRect().top;
      const offsetX = ((width % CELL_SIZE) / 2) - CELL_SIZE;
      const offsetY = (containerTop % CELL_SIZE) - CELL_SIZE;

      const cols = Math.ceil((width - offsetX) / CELL_SIZE) + 2;
      const rows = Math.ceil((height - offsetY) / CELL_SIZE) + 2;

      // Compute deformed grid vertices for the wavy lined boxes
      const vx = new Float32Array(rows * cols);
      const vy = new Float32Array(rows * cols);
      const vProx = new Float32Array(rows * cols);

      const waveAmpBoost = 1 + pointer.speed * 0.7;

      for (let r = 0; r < rows; r++) {
        const baseY = offsetY + r * CELL_SIZE;
        const worldRow = r - Math.floor(containerTop / CELL_SIZE);

        for (let c = 0; c < cols; c++) {
          const baseX = offsetX + c * CELL_SIZE;
          const idx = r * cols + c;

          let dx = 0;
          let dy = 0;
          let ease = 0;

          if (!prefersReducedMotion) {
            // Subtle continuous ambient wave across the grid
            dx += Math.sin(worldRow * 0.42 + time * 1.25) * 2.2;
            dy += Math.cos(c * 0.42 - time * 1.05) * 2.2;

            if (pointer.active > 0.005) {
              const distX = baseX - pointer.x;
              const distY = baseY - pointer.y;
              const dist = Math.hypot(distX, distY);

              if (dist < CURSOR_RADIUS) {
                const p = 1 - dist / CURSOR_RADIUS;
                ease = p * p * (3 - 2 * p);
                const ripple = Math.sin(dist * 0.045 - time * 4.5) * ease * pointer.active * waveAmpBoost;
                const invDist = dist > 0.001 ? 1 / dist : 0;
                dx += distX * invDist * ripple * 11;
                dy += distY * invDist * ripple * 11;
              }
            }
          }

          vx[idx] = baseX + dx;
          vy[idx] = baseY + dy;
          vProx[idx] = ease;
        }
      }

      // Draw crisp base wavy grid lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.075)' : 'rgba(15, 23, 42, 0.065)';
      ctx.beginPath();

      for (let r = 0; r < rows; r++) {
        const rowStart = r * cols;
        ctx.moveTo(vx[rowStart], vy[rowStart]);
        for (let c = 1; c < cols; c++) {
          ctx.lineTo(vx[rowStart + c], vy[rowStart + c]);
        }
      }

      for (let c = 0; c < cols; c++) {
        ctx.moveTo(vx[c], vy[c]);
        for (let r = 1; r < rows; r++) {
          const idx = r * cols + c;
          ctx.lineTo(vx[idx], vy[idx]);
        }
      }
      ctx.stroke();

      // Draw enlarged & shrunk interactive boxes along the wave and around the cursor
      if (!prefersReducedMotion) {
        for (let r = 0; r < rows - 1; r++) {
          const worldRow = r - Math.floor(containerTop / CELL_SIZE);

          for (let c = 0; c < cols - 1; c++) {
            const i00 = r * cols + c;
            const i10 = i00 + 1;
            const i01 = i00 + cols;
            const i11 = i01 + 1;

            const cx = (vx[i00] + vx[i10] + vx[i01] + vx[i11]) * 0.25;
            const cy = (vy[i00] + vy[i10] + vy[i01] + vy[i11]) * 0.25;

            const ambient = Math.sin(c * 0.4 + time * 1.15) * Math.cos(worldRow * 0.36 - time * 0.95);

            let prox = 0;
            let cursorWave = 0;
            if (pointer.active > 0.005) {
              const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
              if (dist < CURSOR_RADIUS) {
                const p = 1 - dist / CURSOR_RADIUS;
                prox = p * p * (3 - 2 * p) * pointer.active;
                cursorWave = Math.sin(dist * 0.05 - time * 4.6);
              }
            }

            // Enlarge (> 1) and shrink (< 1) boxes smoothly with the wave
            const scale = Math.max(
              0.52,
              Math.min(1.36, 1 + ambient * 0.075 + cursorWave * prox * (0.34 + pointer.speed * 0.14))
            );
            const scaleDelta = Math.abs(scale - 1);

            if (prox > 0.02 || scaleDelta > 0.055) {
              const size = CELL_SIZE * scale;
              const half = size * 0.5;
              const bx = cx - half;
              const by = cy - half;

              // Subtle fill inside reactive boxes
              const fillAlpha = prox * (scale > 1 ? 0.09 : 0.04) + (scale > 1.04 ? 0.018 : 0);
              if (fillAlpha > 0.004) {
                ctx.fillStyle = isDark
                  ? scale > 1
                    ? `rgba(251, 191, 36, ${fillAlpha * 0.65})`
                    : `rgba(255, 255, 255, ${fillAlpha * 0.45})`
                  : scale > 1
                    ? `rgba(245, 158, 11, ${fillAlpha * 0.8})`
                    : `rgba(15, 23, 42, ${fillAlpha * 0.55})`;
                ctx.fillRect(bx, by, size, size);
              }

              // Crisp box border that illuminates along the cursor wave
              const strokeAlpha = Math.min(
                0.48,
                (isDark ? 0.09 : 0.08) + prox * (scale > 1 ? 0.28 : 0.18) + scaleDelta * 0.18
              );
              ctx.strokeStyle = isDark
                ? scale > 1.02 && prox > 0.15
                  ? `rgba(251, 191, 36, ${strokeAlpha})`
                  : `rgba(255, 255, 255, ${strokeAlpha})`
                : scale > 1.02 && prox > 0.15
                  ? `rgba(217, 119, 6, ${strokeAlpha})`
                  : `rgba(15, 23, 42, ${strokeAlpha})`;
              ctx.strokeRect(bx, by, size, size);
            }
          }
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;

      if (pointer.lastX > -5000) {
        const moveDist = Math.hypot(nx - pointer.lastX, ny - pointer.lastY);
        pointer.speed = Math.min(1, pointer.speed * 0.75 + moveDist * 0.015);
      }
      pointer.lastX = nx;
      pointer.lastY = ny;
      pointer.targetX = nx;
      pointer.targetY = ny;
      pointer.targetActive = 1;
    };

    const handlePointerLeave = () => {
      pointer.targetActive = 0;
    };

    const handleThemeChange = () => {
      isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (prefersReducedMotion) {
        drawFrame(performance.now());
      }
    };

    const handleMotionChange = (e) => {
      prefersReducedMotion = e.matches;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (prefersReducedMotion) {
        drawFrame(performance.now());
      } else {
        startTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(handleThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="fixed inset-0 block w-full h-screen pointer-events-none"
      />
      {/* Soft ambient radial focus that preserves the box grid across the entire page */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,transparent_60%,rgba(255,255,255,0.28)_100%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,transparent_60%,rgba(9,10,15,0.45)_100%)] pointer-events-none" />
    </div>
  );
};

export default HeroBackground;
