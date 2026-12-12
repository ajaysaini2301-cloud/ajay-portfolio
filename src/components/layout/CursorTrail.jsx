import { useEffect, useRef } from "react";

/*
  Lime Ribbon Cursor v2 (React)
  - Replace your old CursorTrail.jsx with this file. Usage stays the same: <CursorTrail />
  - Glowing lime -> emerald ribbon tail, thicker with speed
  - Ring morphs to hug buttons / links, becomes a bar over inputs
  - Add data-cursor="View" on any element to show a label bubble
  - Click: water ripple waves + droplets. Off on touch devices and reduced-motion.
*/

const CONFIG = {
  color: "#84cc16", // brand lime
  tip: "#10b981", // tail end colour
  ink: "#111111", // dot + label colour
  length: 260, // max tail length in pixels
  follow: 0.36, // how fast the tail catches up to the cursor (lower = lazier, longer tail)
  hideNative: true, // hide the normal arrow cursor
  head: "sparkle", // what shows at the pointer instead of the dot: "sparkle" | "arrow" | "code" | "diamond"
};

const INTERACTIVE =
  'a,button,[role="button"],input,textarea,select,label,summary,[data-cursor]';
const NOT_TEXT = /^(button|submit|checkbox|radio|range|file|color|reset|image)$/;

function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// A circle whose edge wobbles like a water wave
function wavePath(ctx, x, y, r, amp, phase) {
  const steps = 56;
  ctx.beginPath();
  for (let s = 0; s <= steps; s += 1) {
    const a = (s / steps) * Math.PI * 2;
    const rr = r + Math.sin(a * 6 + phase) * amp + Math.sin(a * 3 - phase * 0.7) * amp * 0.6;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (s === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// Draws the shape that sits exactly at the pointer. s = 0..1 scale, t = seconds, spin = extra rotation speed
function drawHead(ctx, type, x, y, s, t, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = "round";
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = CONFIG.ink;

  if (type === "arrow") {
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 17);
    ctx.lineTo(4.5, 13);
    ctx.lineTo(7.5, 20);
    ctx.lineTo(10, 19);
    ctx.lineTo(7, 12);
    ctx.lineTo(13, 12);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  } else if (type === "code") {
    ctx.font = '800 13px "Consolas","Courier New",monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.scale(s, s);
    ctx.lineWidth = 3.5;
    ctx.strokeText("</>", 0, 0);
    ctx.fillText("</>", 0, 0);
  } else if (type === "diamond") {
    ctx.rotate(Math.PI / 4 + t * 0.6 + spin);
    const d = 6.5 * s * (1 + Math.sin(t * 3) * 0.08);
    ctx.beginPath();
    ctx.rect(-d, -d, d * 2, d * 2);
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = CONFIG.color;
    ctx.fillRect(-d / 2.4, -d / 2.4, (d / 2.4) * 2, (d / 2.4) * 2);
  } else {
    // sparkle: 4-point star that slowly spins and breathes when the mouse stops
    ctx.rotate(t * 0.9 + spin);
    const outer = 11 * s * (1 + Math.sin(t * 3) * 0.1);
    const inner = outer * 0.3;
    ctx.beginPath();
    for (let k = 0; k < 8; k += 1) {
      const radius = k % 2 === 0 ? outer : inner;
      const a = (k * Math.PI) / 4 - Math.PI / 2;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 1.8 * s, 0, Math.PI * 2);
    ctx.fillStyle = CONFIG.color;
    ctx.fill();
  }
  ctx.restore();
}

function CursorTrail() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!canvas || !ctx || reduceMotion || !finePointer) return undefined;

    const root = document.documentElement;
    let styleTag = null;
    if (CONFIG.hideNative) {
      styleTag = document.createElement("style");
      styleTag.textContent = "html.cx-on, html.cx-on *{cursor:none !important}";
      document.head.appendChild(styleTag);
    }

    let dpr = 1;
    let W = 0;
    let H = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const N = 40;
    const MAX_LINK = 12;
    const pts = Array.from({ length: N }, () => ({ x: -100, y: -100 }));
    const ring = { x: -100, y: -100, w: 32, h: 32, rad: 16, fill: 0, dot: 5 };
    const bits = [];
    const ripples = [];
    let mx = -100;
    let my = -100;
    let started = false;
    let inside = true;
    let pressed = false;
    let vis = 0;
    let speed = 0;
    let lastMx = -100;
    let lastMy = -100;
    let hovEl = null;
    let hovRad = 0;
    let last = performance.now();
    let raf = 0;

    const pick = (target) => {
      const el = target && target.closest ? target.closest(INTERACTIVE) : null;
      if (el !== hovEl) {
        hovEl = el;
        hovRad = el ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 : 0;
      }
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      mx = e.clientX;
      my = e.clientY;
      if (!started) {
        started = true;
        lastMx = mx;
        lastMy = my;
        pts.forEach((q) => {
          q.x = mx;
          q.y = my;
        });
        ring.x = mx;
        ring.y = my;
        root.classList.add("cx-on");
      }
      inside = true;
      pick(e.target);
    };

    const onDown = (e) => {
      if (e.pointerType === "touch") return;
      onMove(e);
      pressed = true;
      ripples.push({ x: mx, y: my, age: 0 });
      for (let k = 0; k < 7; k += 1) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const sp = 3 + Math.random() * 4;
        bits.push({
          x: mx,
          y: my,
          vx: Math.cos(a) * sp * 0.6,
          vy: Math.sin(a) * sp,
          size: 2 + Math.random() * 2.5,
          life: 1,
          c: k % 3 === 0 ? CONFIG.tip : CONFIG.color,
        });
      }
    };

    const onUp = () => {
      pressed = false;
    };
    const onScroll = () => {
      if (started) pick(document.elementFromPoint(mx, my));
    };
    const onLeave = () => {
      inside = false;
    };
    const onEnter = () => {
      inside = true;
    };

    // Corner-cutting smoother: turns a jagged mouse path into a smooth curve
    const smooth = (arr) => {
      const out = [arr[0]];
      for (let k = 0; k < arr.length - 1; k += 1) {
        const a = arr[k];
        const b = arr[k + 1];
        out.push(
          { x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 },
          { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 }
        );
      }
      out.push(arr[arr.length - 1]);
      return out;
    };

    // The tail is a chain that CHASES the cursor: it stays behind, then catches up when you stop
    const drawTail = () => {
      let path = [{ x: pts[0].x, y: pts[0].y }];
      for (let k = 1; k < pts.length; k += 1) {
        const last = path[path.length - 1];
        if (Math.hypot(pts[k].x - last.x, pts[k].y - last.y) > 1.2) path.push({ x: pts[k].x, y: pts[k].y });
      }
      if (path.length < 3) return;
      path = smooth(smooth(path));

      // resample at even spacing so the width/normals stay stable
      const gap = 4;
      const maxPts = Math.floor(CONFIG.length / gap);
      const res = [path[0]];
      let acc = 0; // distance walked since the last point was placed
      for (let k = 1; k < path.length && res.length < maxPts; k += 1) {
        const to = path[k];
        let ax = path[k - 1].x;
        let ay = path[k - 1].y;
        let seg = Math.hypot(to.x - ax, to.y - ay);
        while (seg > 0 && acc + seg >= gap && res.length < maxPts) {
          const r = (gap - acc) / seg;
          ax += (to.x - ax) * r;
          ay += (to.y - ay) * r;
          res.push({ x: ax, y: ay });
          seg = Math.hypot(to.x - ax, to.y - ay);
          acc = 0;
        }
        acc += seg;
      }
      const n = res.length;
      if (n < 4) return;

      const w0 = Math.min(9, 2 + n * 0.28);
      const left = [];
      const right = [];
      for (let k = 0; k < n; k += 1) {
        const a = res[Math.max(k - 2, 0)];
        const b = res[Math.min(k + 2, n - 1)];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const w = w0 * Math.pow(1 - k / (n - 1), 1.1);
        left.push({ x: res[k].x - (dy / d) * w, y: res[k].y + (dx / d) * w });
        right.push({ x: res[k].x + (dy / d) * w, y: res[k].y - (dx / d) * w });
      }

      const g = ctx.createLinearGradient(res[0].x, res[0].y, res[n - 1].x, res[n - 1].y);
      g.addColorStop(0, CONFIG.color);
      g.addColorStop(0.55, CONFIG.tip);
      g.addColorStop(1, rgba(CONFIG.tip, 0));
      ctx.fillStyle = g;
      ctx.shadowColor = rgba(CONFIG.color, 0.4);
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let k = 1; k < n; k += 1) ctx.lineTo(left[k].x, left[k].y);
      for (let k = n - 1; k >= 0; k -= 1) ctx.lineTo(right[k].x, right[k].y);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
      last = now;
      const f = (b) => 1 - Math.pow(1 - b, dt * 60);
      ctx.clearRect(0, 0, W, H);
      vis += ((inside && started ? 1 : 0) - vis) * f(0.2);

      if (started && vis > 0.01) {
        ctx.globalAlpha = vis;

        // chain physics in small sub-steps so fast mouse moves stay smooth
        const sub = 4;
        const ease = 1 - Math.pow(1 - CONFIG.follow, (dt * 60) / sub);
        for (let st = 1; st <= sub; st += 1) {
          pts[0].x = lastMx + ((mx - lastMx) * st) / sub;
          pts[0].y = lastMy + ((my - lastMy) * st) / sub;
          for (let i = 1; i < N; i += 1) {
            pts[i].x += (pts[i - 1].x - pts[i].x) * ease;
            pts[i].y += (pts[i - 1].y - pts[i].y) * ease;
            const dx = pts[i].x - pts[i - 1].x;
            const dy = pts[i].y - pts[i - 1].y;
            const d = Math.hypot(dx, dy);
            if (d > MAX_LINK) {
              pts[i].x = pts[i - 1].x + (dx / d) * MAX_LINK;
              pts[i].y = pts[i - 1].y + (dy / d) * MAX_LINK;
            }
          }
        }
        speed += (Math.hypot(mx - lastMx, my - lastMy) / (dt * 60) - speed) * f(0.2);
        lastMx = mx;
        lastMy = my;
        drawTail();

        // ring targets
        let mode = "idle";
        let tw = 32;
        let th = 32;
        let tr = 16;
        let tx = mx;
        let ty = my;
        let tf = 0;
        let label = "";
        if (hovEl && hovEl.isConnected) {
          const tag = hovEl.tagName;
          if (tag === "TEXTAREA" || (tag === "INPUT" && !NOT_TEXT.test(hovEl.type))) {
            mode = "text";
            tw = 3;
            th = 26;
            tr = 2;
            tf = 1;
          } else if (hovEl.dataset.cursor) {
            mode = "label";
            label = hovEl.dataset.cursor;
            tw = 78;
            th = 78;
            tr = 39;
            tf = 0.95;
          } else {
            const b = hovEl.getBoundingClientRect();
            if (b.width > 0 && b.width < 360 && b.height < 140) {
              mode = "morph";
              tw = b.width + 14;
              th = b.height + 10;
              tr = Math.min(th / 2, hovRad + 5);
              const cx = b.left + b.width / 2;
              const cy = b.top + b.height / 2;
              tx = cx + (mx - cx) * 0.18;
              ty = cy + (my - cy) * 0.18;
              tf = 0.14;
            } else {
              tw = 46;
              th = 46;
              tr = 23;
              tf = 0.12;
            }
          }
        }

        const scale = pressed ? 0.86 : 1;
        const follow = mode === "morph" ? 0.28 : 0.2;
        ring.x += (tx - ring.x) * f(follow);
        ring.y += (ty - ring.y) * f(follow);
        ring.w += (tw * scale - ring.w) * f(0.25);
        ring.h += (th * scale - ring.h) * f(0.25);
        ring.rad += (tr - ring.rad) * f(0.25);
        ring.fill += (tf - ring.fill) * f(0.2);
        ring.dot += ((mode === "idle" ? 5 : mode === "morph" ? 3 : 0) - ring.dot) * f(0.3);

        roundRect(ctx, ring.x - ring.w / 2, ring.y - ring.h / 2, ring.w, ring.h, ring.rad);
        if (ring.fill > 0.01) {
          ctx.fillStyle = rgba(CONFIG.color, ring.fill * vis);
          ctx.fill();
        }
        ctx.lineWidth = 2;
        ctx.strokeStyle = CONFIG.color;
        ctx.stroke();

        if (mode === "label" && ring.w > 50) {
          ctx.globalAlpha = vis * Math.min(1, (ring.w - 50) / 26);
          ctx.fillStyle = CONFIG.ink;
          ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, ring.x, ring.y + 1);
          ctx.globalAlpha = vis;
        }

        if (ring.dot > 0.3) {
          drawHead(ctx, CONFIG.head, mx, my, ring.dot / 5, now / 1000, Math.min(speed * 0.08, 1.2));
        }
        ctx.globalAlpha = 1;
      }

      // water ripples: wobbly rings, soft water body, shine line
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.age += dt;
        if (rp.age > 2) {
          ripples.splice(i, 1);
        } else {
          for (let ringIdx = 0; ringIdx < 4; ringIdx += 1) {
            const p = Math.min(Math.max((rp.age - ringIdx * 0.13) / 1.35, 0), 1);
            if (p > 0 && p < 1) {
              const eased = 1 - Math.pow(1 - p, 3);
              const radius = eased * (150 - ringIdx * 14);
              const fade = Math.pow(1 - p, 1.4) * (1 - ringIdx * 0.18);
              const amp = (3.2 - ringIdx * 0.4) * (1 - p);
              const phase = rp.age * 7 + ringIdx;
              if (ringIdx === 0) {
                const g = ctx.createRadialGradient(rp.x, rp.y, radius * 0.35, rp.x, rp.y, radius);
                g.addColorStop(0, rgba(CONFIG.color, 0));
                g.addColorStop(1, rgba(CONFIG.tip, 0.2 * fade));
                wavePath(ctx, rp.x, rp.y, radius, amp, phase);
                ctx.fillStyle = g;
                ctx.fill();
              }
              wavePath(ctx, rp.x, rp.y, radius, amp, phase);
              ctx.lineWidth = 0.8 + 3 * (1 - p);
              ctx.strokeStyle = rgba(CONFIG.color, fade);
              ctx.stroke();
              wavePath(ctx, rp.x, rp.y, radius * 0.9, amp * 0.7, phase + 1.7);
              ctx.lineWidth = 1;
              ctx.strokeStyle = rgba(CONFIG.tip, fade * 0.55);
              ctx.stroke();
            }
          }
        }
      }

      // water droplets: jump up, fall with gravity
      for (let i = bits.length - 1; i >= 0; i -= 1) {
        const q = bits[i];
        const k60 = dt * 60;
        q.vy += 0.35 * k60;
        q.x += q.vx * k60;
        q.y += q.vy * k60;
        q.life -= 1.4 * dt;
        if (q.life <= 0) {
          bits.splice(i, 1);
        } else {
          ctx.globalAlpha = q.life;
          ctx.fillStyle = q.c;
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.size * (0.5 + q.life * 0.5), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    root.addEventListener("mouseenter", onEnter);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("mouseleave", onLeave);
      root.removeEventListener("mouseenter", onEnter);
      root.classList.remove("cx-on");
      if (styleTag) styleTag.remove();
      ctx.clearRect(0, 0, W, H);
    };
  }, []);

  return (
    <canvas
      id="cursor-trail"
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 2147483647,
      }}
    />
  );
}

export default CursorTrail;