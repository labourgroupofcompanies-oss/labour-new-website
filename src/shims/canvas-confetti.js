/**
 * Lightweight Canvas Confetti implementation / shim
 */
export default function confetti(options = {}) {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '999999';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);

    const particleCount = options.particleCount || 50;
    const colors = options.colors || ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff'];
    const origin = options.origin || { x: 0.5, y: 0.5 };
    const startX = width * (origin.x ?? 0.5);
    const startY = height * (origin.y ?? 0.5);

    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      const angle = (options.angle ? (options.angle * Math.PI) / 180 : Math.random() * Math.PI * 2);
      const speed = (options.startVelocity || 30) * (0.5 + Math.random() * 0.8);
      particles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 10,
        vy: (Math.sin(angle) * speed) - (options.angle ? 0 : 5) - Math.random() * 10,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
        gravity: 0.5,
        decay: 0.015 + Math.random() * 0.015,
      });
    }

    let animationFrame;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let active = 0;

      for (const p of particles) {
        if (p.opacity <= 0) continue;
        active++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.98;
        p.rotation += p.rotationSpeed;
        p.opacity -= p.decay;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      if (active > 0) {
        animationFrame = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(animationFrame);
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      }
    };

    render();
  } catch (err) {
    console.warn('Confetti effect failed:', err);
  }
}
