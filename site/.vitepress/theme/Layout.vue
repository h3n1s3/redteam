<script setup>
import DefaultTheme from 'vitepress/theme'
import SkillTree from './SkillTree.vue'
const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <!-- Trang chủ: cây kỹ năng lên ngay dưới hero, trên các thẻ học phần -->
    <template #home-features-before>
      <section class="home-tree">
        <div class="home-tree-inner">
          <h2 class="home-tree-title">Bản đồ kỹ năng<span class="cur">_</span></h2>
          <p class="home-tree-sub">
            Gốc là <b>RCE</b> — chỗ đứng đầu tiên. Leo dần lên theo lộ trình; đỉnh cây là mục tiêu
            <b>làm chủ domain</b>. Làm hết quiz trong bài sẽ tự cộng tiến độ, nhánh đủ 100% sẽ phát sáng.
            Bấm một nhánh để vào học ngay.
          </p>
          <SkillTree />
        </div>
      </section>
    </template>
  </Layout>
</template>

<style scoped>
.home-tree-inner {
  max-width: 1152px;
  margin: 1.2rem auto 0.4rem;
  padding: 0 24px;
}
.home-tree-title {
  font-size: 1.7rem;
  font-weight: 800;
  letter-spacing: -0.4px;
  color: var(--vp-c-text-1);
  margin: 0 0 0.3rem;
}
.cur {
  color: var(--vp-c-brand-1);
  font-weight: 700;
  margin-left: 2px;
  animation: cur-blink 1.1s step-end infinite;
}
@keyframes cur-blink { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }
.home-tree-sub {
  color: var(--vp-c-text-2);
  font-size: 0.98rem;
  line-height: 1.6;
  max-width: 70ch;
  margin: 0 0 0.6rem;
}
.home-tree-sub b { color: var(--vp-c-brand-1); }
@media (max-width: 640px) { .home-tree-inner { padding: 0 16px; } }
</style>
