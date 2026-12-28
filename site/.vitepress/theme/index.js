import DefaultTheme from 'vitepress/theme'
import './custom.css'
import SkillTree from './SkillTree.vue'
import Layout from './Layout.vue'

// Chuẩn hóa đường dẫn: bỏ base (vd /redteam/), đuôi .html và "/" cuối.
// Nhờ bỏ base nên key tiến độ luôn dạng /linux-privesc/... dù deploy ở đâu.
const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/'
function normPath(p) {
  if (!p) return p
  p = p.replace(/\.html$/, '')
  if (BASE !== '/' && p.startsWith(BASE)) p = '/' + p.slice(BASE.length)
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
  return p
}

function loadProgress() {
  try { return JSON.parse(localStorage.getItem('rta-progress') || '{}') } catch { return {} }
}
function saveProgress(pr) {
  try { localStorage.setItem('rta-progress', JSON.stringify(pr)) } catch {}
}

function toast(msg) {
  let t = document.getElementById('rta-toast')
  if (!t) {
    t = document.createElement('div')
    t.id = 'rta-toast'
    document.body.appendChild(t)
  }
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(t._timer)
  t._timer = setTimeout(() => t.classList.remove('show'), 2600)
}

// Khi mọi câu trắc nghiệm trên trang đã được trả lời → đánh dấu bài đã học.
function maybeComplete() {
  const all = document.querySelectorAll('.mcq')
  if (!all.length) return
  const done = document.querySelectorAll('.mcq.answered')
  if (done.length < all.length) return
  const key = normPath(window.location.pathname)
  const pr = loadProgress()
  if (!pr[key]) {
    pr[key] = true
    saveProgress(pr)
    toast('✓ Đã hoàn thành bài này — tiến độ cập nhật ở Bản đồ kỹ năng')
    window.dispatchEvent(new CustomEvent('rta-progress-updated'))
  }
}

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('SkillTree', SkillTree)

    if (typeof window === 'undefined') return
    if (window.__mcqInit) return
    window.__mcqInit = true

    document.addEventListener('click', (e) => {
      const li = e.target.closest('.mcq-opts li')
      if (!li) return
      const mcq = li.closest('.mcq')
      if (!mcq || mcq.classList.contains('answered')) return

      mcq.classList.add('answered')
      const correct = li.getAttribute('data-correct') === 'true'
      li.classList.add(correct ? 'is-correct' : 'chosen-wrong')
      mcq.querySelectorAll('.mcq-opts li[data-correct="true"]').forEach((x) => {
        x.classList.add('is-correct')
      })
      maybeComplete()
    })

    // Spotlight bám con trỏ cho feature card (phong cách React Bits)
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest && e.target.closest('.VPFeature')
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px')
      card.style.setProperty('--my', (e.clientY - r.top) + 'px')
    }, { passive: true })
  }
}
