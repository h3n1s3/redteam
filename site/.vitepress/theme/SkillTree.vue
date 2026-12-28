<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'

/* ------------------------------------------------------------------ *
 * Cây tri thức phát sáng — gốc là RCE, mỗi nhánh một mảng kiến thức.
 * Nền hạt động (canvas), nhánh phát sáng chảy năng lượng, nút kính mờ
 * với vòng tiến độ; nhánh hoàn thành 100% sẽ bừng sáng.
 * Tiến độ đọc từ localStorage key 'rta-progress'.
 * ------------------------------------------------------------------ */

const VB_W = 1000
const VB_H = 680
const CORE = { x: 500, y: 612 }
const FORK = { x: 500, y: 452 }
const LBT = { x: 330, y: 370 }   // ngọn cành trái
const RBT = { x: 670, y: 370 }   // ngọn cành phải

const branches = [
  { id: 'access',  name: 'Truy cập ban đầu', link: '/initial-access/',
    lessons: ['/initial-access/phishing', '/initial-access/html-smuggling', '/initial-access/office-macro', '/initial-access/clickfix'] },
  { id: 'linux',   name: 'Leo quyền Linux', link: '/linux-privesc/',
    lessons: ['/linux-privesc/liet-ke', '/linux-privesc/sudo', '/linux-privesc/suid', '/linux-privesc/capabilities', '/linux-privesc/cron'] },
  { id: 'win',     name: 'Leo quyền Windows', link: '/windows-privesc/',
    lessons: ['/windows-privesc/liet-ke', '/windows-privesc/token-dac-quyen', '/windows-privesc/dich-vu', '/windows-privesc/registry-msi', '/windows-privesc/uac'] },
  { id: 'pivot',   name: 'Pivoting', link: '/pivoting/',
    lessons: ['/pivoting/mo-hinh', '/pivoting/ssh', '/pivoting/socks', '/pivoting/chisel-ligolo'] },
  { id: 'ad',      name: 'Active Directory', link: '/active-directory/',
    lessons: ['/active-directory/nen-tang', '/active-directory/liet-ke', '/active-directory/spraying', '/active-directory/asrep', '/active-directory/kerberoasting', '/active-directory/acl'] },
  { id: 'adnc',    name: 'AD nâng cao', link: '/ad-nangcao/',
    lessons: ['/ad-nangcao/adcs-nen-tang', '/ad-nangcao/adcs-esc1', '/ad-nangcao/adcs-esc8', '/ad-nangcao/relay-coerce', '/ad-nangcao/delegation', '/ad-nangcao/trust'] },
  { id: 'cloud',   name: 'Cloud', link: '/cloud/',
    lessons: ['/cloud/nen-tang', '/cloud/aws', '/cloud/azure'] },
  { id: 'persist', name: 'Persistence', link: '/persistence/',
    lessons: ['/persistence/linux', '/persistence/windows', '/persistence/active-directory'] },
  { id: 'c2',      name: 'C2', link: '/c2/',
    lessons: ['/c2/kien-truc', '/c2/kenh-lien-lac', '/c2/frameworks'] },
  { id: 'evasion', name: 'Né EDR / AMSI', link: '/evasion/',
    lessons: ['/evasion/amsi', '/evasion/edr-co-che', '/evasion/ne-tranh', '/evasion/lolbas'] }
]

// Vị trí nút trong tán lá: 2 tầng xen kẽ (sau/trước) tạo chiều sâu, tránh đè nhau.
function nodeXY(i) {
  const x = 100 + i * ((VB_W - 200) / (branches.length - 1))
  const t = (x - 500) / 400
  const back = i % 2 === 0
  const y = (back ? 150 : 248) + 26 * t * t
  return { x: Math.round(x), y: Math.round(y), back }
}

// Thân & cành lớn (tĩnh)
const trunk = { d: `M ${CORE.x} ${CORE.y} C 496 558 504 505 ${FORK.x} ${FORK.y}`, w: 15 }
const boughs = [
  { d: `M ${FORK.x} ${FORK.y} C 450 425 385 392 ${LBT.x} ${LBT.y}`, w: 9 },
  { d: `M ${FORK.x} ${FORK.y} C 550 425 615 392 ${RBT.x} ${RBT.y}`, w: 9 }
]
const roots = [
  `M ${CORE.x} ${CORE.y} C 468 628 440 640 408 656`,
  `M ${CORE.x} ${CORE.y} C 532 628 560 640 592 656`,
  `M ${CORE.x} ${CORE.y} C 500 636 498 650 494 668`,
  `M ${CORE.x} ${CORE.y} C 486 630 466 646 450 664`,
  `M ${CORE.x} ${CORE.y} C 514 630 534 646 550 664`
]

function branchPath(n) {
  const tip = n.side === 'L' ? LBT : RBT
  const sx = tip.x, sy = tip.y, ex = n.x, ey = n.y + 18
  const c1x = sx + (ex - sx) * 0.3, c1y = sy - 32
  const c2x = ex, c2y = ey + 58
  return `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`
}

/* --------------------------- tiến độ --------------------------- */
const progress = ref({})
function load() { try { progress.value = JSON.parse(localStorage.getItem('rta-progress') || '{}') } catch { progress.value = {} } }

const nodes = computed(() => branches.map((b, i) => {
  const p = nodeXY(i)
  const done = b.lessons.filter((l) => progress.value[l]).length
  const pct = Math.round((done / b.lessons.length) * 100)
  return { ...b, ...p, side: i < branches.length / 2 ? 'L' : 'R', done, total: b.lessons.length, pct, d: '' }
}).map((n) => ({ ...n, d: branchPath(n) })))

const totalPct = computed(() => {
  const all = branches.reduce((s, b) => s + b.lessons.length, 0)
  const done = branches.reduce((s, b) => s + b.lessons.filter((l) => progress.value[l]).length, 0)
  return Math.round((done / all) * 100)
})

function nodeStyle(n) {
  return { left: (n.x / VB_W * 100) + '%', top: (n.y / VB_H * 100) + '%', '--pct': n.pct }
}
function go(link) { if (typeof window !== 'undefined') window.location.href = withBase(link) }
function reset() { try { localStorage.removeItem('rta-progress') } catch {}; load() }
function spot(e) {
  const t = e.currentTarget, r = t.getBoundingClientRect()
  t.style.setProperty('--mx', (e.clientX - r.left) + 'px')
  t.style.setProperty('--my', (e.clientY - r.top) + 'px')
}

/* --------------------------- nền hạt --------------------------- */
const wrap = ref(null)
const cv = ref(null)
let raf = 0, ro = null, onMove = null, onLeave = null

function startCanvas() {
  const c = cv.value, box = wrap.value
  if (!c || !box) return
  const ctx = c.getContext('2d')
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let w = 0, h = 0, dpr = 1
  const mouse = { x: -999, y: -999 }
  let parts = []

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = box.clientWidth; h = box.clientHeight
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
    c.style.width = w + 'px'; c.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const N = Math.max(36, Math.min(96, Math.round(w / 11)))
    parts = Array.from({ length: N }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22 - 0.05,
      r: Math.random() * 1.5 + 0.5, a: Math.random() * 0.5 + 0.25
    }))
  }
  resize()

  function frame() {
    ctx.clearRect(0, 0, w, h)
    // đường nối gần nhau
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]
      for (let j = i + 1; j < parts.length; j++) {
        const q = parts[j], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy
        if (dd < 120 * 120) {
          const o = (1 - Math.sqrt(dd) / 120) * 0.12
          ctx.strokeStyle = `rgba(159,239,0,${o})`; ctx.lineWidth = 0.6
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke()
        }
      }
      // tương tác chuột
      const mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my
      if (md < 150 * 150) {
        const dist = Math.sqrt(md) || 1
        const o = (1 - dist / 150) * 0.5
        ctx.strokeStyle = `rgba(214,255,122,${o})`; ctx.lineWidth = 0.7
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke()
        p.vx += (mx / dist) * 0.012; p.vy += (my / dist) * 0.012
      }
    }
    // hạt
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy
      p.vx *= 0.99; p.vy *= 0.99
      if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10
      if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10
      ctx.beginPath()
      ctx.fillStyle = `rgba(170,240,40,${p.a})`
      ctx.shadowColor = 'rgba(159,239,0,0.8)'; ctx.shadowBlur = 6
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      ctx.shadowBlur = 0
    }
    raf = requestAnimationFrame(frame)
  }

  if (reduce) { frame(); cancelAnimationFrame(raf); raf = 0 } else { frame() }

  onMove = (e) => { const r = box.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
  onLeave = () => { mouse.x = -999; mouse.y = -999 }
  box.addEventListener('mousemove', onMove)
  box.addEventListener('mouseleave', onLeave)
  ro = new ResizeObserver(resize); ro.observe(box)
}

onMounted(() => {
  load()
  window.addEventListener('rta-progress-updated', load)
  window.addEventListener('storage', load)
  startCanvas()
})
onBeforeUnmount(() => {
  window.removeEventListener('rta-progress-updated', load)
  window.removeEventListener('storage', load)
  if (raf) cancelAnimationFrame(raf)
  if (ro) ro.disconnect()
  if (wrap.value && onMove) { wrap.value.removeEventListener('mousemove', onMove); wrap.value.removeEventListener('mouseleave', onLeave) }
})
</script>

<template>
  <div class="skilltree">
    <div class="st-head">
      <div class="st-badge">
        <span class="st-dot" /> Bản đồ kỹ năng
      </div>
      <div class="st-right">
        <div class="st-meter" :title="totalPct + '% toàn bộ bài học'">
          <div class="st-meter-bar"><i :style="{ width: totalPct + '%' }" /></div>
          <span><b>{{ totalPct }}%</b> tổng</span>
        </div>
        <button class="st-reset" @click="reset" title="Xóa tiến độ đã lưu trên trình duyệt này">đặt lại</button>
      </div>
    </div>

    <div ref="wrap" class="st-stage">
      <canvas ref="cv" class="st-canvas" />

      <svg class="st-svg" :viewBox="`0 0 ${VB_W} ${VB_H}`" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id="st-br" gradientUnits="userSpaceOnUse" :x1="0" :y1="CORE.y" :x2="0" y2="120">
            <stop offset="0%" stop-color="#2d4a16" />
            <stop offset="55%" stop-color="#6fb013" />
            <stop offset="100%" stop-color="#c9ff5a" />
          </linearGradient>
          <radialGradient id="st-core" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stop-color="#f3ffd0" />
            <stop offset="35%" stop-color="#9fef00" />
            <stop offset="100%" stop-color="#2c5406" />
          </radialGradient>
          <filter id="st-glow" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="7" /></filter>
          <filter id="st-glow2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>

        <!-- quầng sáng tán + gốc -->
        <ellipse cx="500" cy="230" rx="400" ry="160" fill="#9fef00" opacity="0.035" filter="url(#st-glow)" />
        <ellipse :cx="CORE.x" :cy="CORE.y + 8" rx="180" ry="30" fill="#9fef00" opacity="0.10" filter="url(#st-glow)" />

        <!-- rễ -->
        <path v-for="(r, i) in roots" :key="'rt' + i" :d="r" class="st-root" fill="none" />

        <!-- thân + cành lớn: hào quang rồi lõi -->
        <g filter="url(#st-glow2)" opacity="0.55">
          <path :d="trunk.d" fill="none" stroke="#9fef00" :stroke-width="trunk.w + 7" stroke-linecap="round" />
          <path v-for="(b, i) in boughs" :key="'bg' + i" :d="b.d" fill="none" stroke="#9fef00" :stroke-width="b.w + 6" stroke-linecap="round" />
        </g>
        <path :d="trunk.d" fill="none" stroke="url(#st-br)" :stroke-width="trunk.w" stroke-linecap="round" />
        <path v-for="(b, i) in boughs" :key="'b' + i" :d="b.d" fill="none" stroke="url(#st-br)" :stroke-width="b.w" stroke-linecap="round" />

        <!-- nhánh tới từng nút -->
        <g v-for="n in nodes" :key="'br' + n.id">
          <path :d="n.d" fill="none" stroke="url(#st-br)" :stroke-width="2.4 + n.pct / 100 * 2.6"
            stroke-linecap="round" :opacity="0.3 + n.pct / 100 * 0.6"
            :class="{ lit: n.pct === 100 }" :style="{ filter: n.pct === 100 ? 'drop-shadow(0 0 5px rgba(159,239,0,.8))' : 'none' }" />
          <path v-if="n.pct > 0" :d="n.d" fill="none" class="st-flow"
            :style="{ opacity: 0.25 + n.pct / 100 * 0.6 }" />
        </g>

        <!-- lõi RCE -->
        <circle :cx="CORE.x" :cy="CORE.y" r="46" class="st-core-halo" filter="url(#st-glow)" />
        <circle :cx="CORE.x" :cy="CORE.y" r="30" fill="url(#st-core)" class="st-core-body" />
        <circle :cx="CORE.x" :cy="CORE.y" r="30" fill="none" stroke="#eaffb0" stroke-width="1.4" opacity="0.7" />
        <text :x="CORE.x" :y="CORE.y - 2" class="st-core-t">RCE</text>
        <text :x="CORE.x" :y="CORE.y + 12" class="st-core-s">chỗ đứng</text>
      </svg>

      <!-- nút kỹ năng (HTML, kính mờ) -->
      <button v-for="(n, i) in nodes" :key="n.id" class="st-node"
        :class="{ lit: n.pct === 100, started: n.pct > 0 && n.pct < 100, back: n.back }"
        :style="[nodeStyle(n), { animationDelay: 0.25 + i * 0.07 + 's' }]"
        @mousemove="spot" @click="go(n.link)" :aria-label="n.name + ' — ' + n.pct + '%'">
        <span class="st-ring" />
        <span class="st-face">
          <span class="st-pct">{{ n.pct }}<i>%</i></span>
          <span class="st-frac">{{ n.done }}/{{ n.total }}</span>
        </span>
        <span class="st-check" v-if="n.pct === 100">✦</span>
        <span class="st-label">{{ n.name }}</span>
      </button>
    </div>

    <p class="st-hint">Chạm một <b>nhánh</b> để vào học. Hoàn thành quiz trong bài sẽ nuôi tiến độ — nhánh đủ <b>100%</b> sẽ bừng sáng.</p>
  </div>
</template>

<style scoped>
.skilltree {
  margin: 1.2rem 0 2rem;
  --g: #9fef00; --g2: #d6ff7a; --gdim: #4e7a1c;
}

/* đầu bảng */
.st-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; gap: 0.75rem; flex-wrap: wrap; }
.st-badge { display: inline-flex; align-items: center; gap: 0.5rem; font-family: var(--vp-font-family-mono); font-size: 0.78rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--vp-c-text-2); }
.st-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--g); box-shadow: 0 0 10px var(--g); animation: blink 2.2s ease-in-out infinite; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.st-right { display: flex; align-items: center; gap: 0.7rem; }
.st-meter { display: flex; align-items: center; gap: 0.5rem; font-family: var(--vp-font-family-mono); font-size: 0.78rem; color: var(--vp-c-text-3); }
.st-meter b { color: var(--g); }
.st-meter-bar { width: 96px; height: 6px; border-radius: 999px; background: rgba(159,239,0,0.12); overflow: hidden; }
.st-meter-bar i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #6fb013, var(--g)); box-shadow: 0 0 8px rgba(159,239,0,0.6); transition: width 0.6s cubic-bezier(.2,.7,.3,1); }
.st-reset { font-size: 0.72rem; padding: 0.22rem 0.7rem; border-radius: 999px; border: 1px solid var(--vp-c-divider); background: transparent; color: var(--vp-c-text-3); cursor: pointer; transition: all 0.15s; font-family: var(--vp-font-family-mono); }
.st-reset:hover { border-color: var(--g); color: var(--g); }

/* sân khấu */
.st-stage {
  position: relative; width: 100%; aspect-ratio: 1000 / 680; border-radius: 18px; overflow: hidden;
  background:
    radial-gradient(120% 90% at 50% 8%, rgba(159,239,0,0.06), transparent 52%),
    radial-gradient(70% 60% at 50% 100%, rgba(159,239,0,0.07), transparent 60%),
    linear-gradient(180deg, #0b1a12 0%, #081009 55%, #05080c 100%);
  box-shadow: 0 30px 80px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(159,239,0,0.10), inset 0 0 120px rgba(0,0,0,0.5);
}
.st-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; }
.st-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; }

.st-root { stroke: #243318; stroke-width: 3.5; stroke-linecap: round; opacity: 0.8; }
.st-flow { stroke: var(--g2); stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 2 15; animation: flow 1.1s linear infinite; filter: drop-shadow(0 0 3px rgba(214,255,122,0.8)); }
@keyframes flow { to { stroke-dashoffset: -17; } }

.st-core-halo { fill: var(--g); opacity: 0.35; animation: corePulse 2.6s ease-in-out infinite; }
@keyframes corePulse { 0%, 100% { opacity: 0.25; r: 42px; } 50% { opacity: 0.5; r: 52px; } }
.st-core-t { fill: #0d1b05; font-family: var(--vp-font-family-mono); font-weight: 800; font-size: 15px; text-anchor: middle; letter-spacing: 0.04em; }
.st-core-s { fill: #244207; font-family: var(--vp-font-family-mono); font-weight: 600; font-size: 8.5px; text-anchor: middle; }

/* nút kỹ năng */
.st-node {
  position: absolute; z-index: 3; width: 84px; height: 84px; padding: 0; border: 0; background: none;
  transform: translate(-50%, -50%); cursor: pointer; opacity: 1;
  animation: nodeIn 0.6s cubic-bezier(.2,.7,.3,1) backwards;
  transition: transform 0.22s cubic-bezier(.2,.7,.3,1), filter 0.25s;
  --mx: 50%; --my: 50%;
}
.st-node.back { width: 76px; height: 76px; }
@keyframes nodeIn { from { opacity: 0; transform: translate(-50%, -34%) scale(0.78); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
.st-node:hover { transform: translate(-50%, -50%) scale(1.09); filter: drop-shadow(0 10px 24px rgba(159,239,0,0.35)); z-index: 6; }

.st-ring {
  position: absolute; inset: 0; border-radius: 50%;
  background: conic-gradient(from -90deg, var(--g) calc(var(--pct) * 1%), rgba(255,255,255,0.07) 0);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4px));
  filter: drop-shadow(0 0 6px rgba(159,239,0,0.35)); transition: background 0.5s ease;
}
.st-face {
  position: absolute; inset: 7px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0;
  background: radial-gradient(circle at 50% 30%, rgba(24,42,26,0.92), rgba(7,13,11,0.94));
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  border: 1px solid rgba(159,239,0,0.16); box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), inset 0 0 18px rgba(0,0,0,0.5);
}
.st-node::after {
  content: ''; position: absolute; inset: 0; border-radius: 50%; pointer-events: none; opacity: 0; transition: opacity 0.25s;
  background: radial-gradient(90px circle at var(--mx) var(--my), rgba(159,239,0,0.25), transparent 62%);
}
.st-node:hover::after { opacity: 1; }

.st-pct { font-family: var(--vp-font-family-mono); font-weight: 800; font-size: 17px; line-height: 1; color: #eaf5d6; }
.st-node.back .st-pct { font-size: 15px; }
.st-pct i { font-style: normal; font-size: 10px; opacity: 0.6; margin-left: 1px; }
.st-frac { font-family: var(--vp-font-family-mono); font-size: 9px; color: var(--vp-c-text-3); margin-top: 1px; letter-spacing: 0.03em; }

.st-label {
  position: absolute; left: 50%; transform: translateX(-50%); white-space: nowrap;
  font-size: 11.5px; font-weight: 600; letter-spacing: 0.01em; color: #b4c0d6; text-shadow: 0 1px 6px rgba(0,0,0,0.8);
  transition: color 0.2s;
}
.st-node:not(.back) .st-label { top: calc(100% + 7px); }
.st-node.back .st-label { bottom: calc(100% + 7px); }
.st-node:hover .st-label { color: #f1f6fd; }

.st-node.started .st-face { border-color: rgba(159,239,0,0.3); }
.st-node.started .st-label { color: #cfe0a8; }

/* hoàn thành — bừng sáng */
.st-node.lit .st-face { background: radial-gradient(circle at 50% 28%, #f1ffbf, #9fef00 58%, #4e7a1c); border-color: var(--g2); }
.st-node.lit .st-pct { color: #142405; }
.st-node.lit .st-frac { color: #2d4a0d; }
.st-node.lit .st-label { color: var(--g2); text-shadow: 0 0 10px rgba(159,239,0,0.5); }
.st-node.lit::before {
  content: ''; position: absolute; inset: -12px; border-radius: 50%; z-index: -1;
  background: radial-gradient(circle, rgba(159,239,0,0.5), transparent 68%); animation: halo 2.4s ease-in-out infinite;
}
@keyframes halo { 0%, 100% { opacity: 0.4; transform: scale(0.94); } 50% { opacity: 0.85; transform: scale(1.1); } }
.st-check {
  position: absolute; top: -4px; right: -4px; width: 20px; height: 20px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; font-size: 11px; color: #11200a;
  background: var(--g2); box-shadow: 0 0 10px rgba(159,239,0,0.8); z-index: 2;
}

.st-hint { font-size: 0.86rem; color: var(--vp-c-text-3); text-align: center; margin-top: 0.7rem; }
.st-hint b { color: var(--g); font-weight: 600; }

@media (max-width: 760px) {
  .st-node { width: 64px; height: 64px; }
  .st-node.back { width: 58px; height: 58px; }
  .st-pct { font-size: 13px; } .st-node.back .st-pct { font-size: 12px; }
  .st-frac { font-size: 8px; } .st-label { font-size: 10px; }
}

@media (prefers-reduced-motion: reduce) {
  .st-node { animation: none; opacity: 1; }
  .st-flow, .st-core-halo, .st-node.lit::before, .st-dot { animation: none; }
}

/* chế độ sáng */
html:not(.dark) .st-label { color: #41506b; text-shadow: none; }
html:not(.dark) .st-node:hover .st-label { color: #1b2740; }
</style>
