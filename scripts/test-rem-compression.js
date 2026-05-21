/**
 * test-rem-compression.js — rem 压缩系统性差异测试
 *
 * 测试目标：PrinciplesManager 筛选 Chips 的 padding 值
 * 期望值（基于设计稿）：px-7=28px, py-4=16px, pb-10=40px
 * 在 14px root 下的实际值：24.5px, 14px, 35px
 */

import { chromium } from 'playwright';

async function extractFilterChips(url, label) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });

  const result = await page.evaluate(() => {
    const R = { meta: {}, filterChips: [], padding: [] };

    // 全局 font-size
    const htmlCS = window.getComputedStyle(document.documentElement);
    R.meta.rootFontSize = htmlCS.fontSize;
    R.meta.rootFontSizePx = parseFloat(htmlCS.fontSize);

    // 找筛选栏区域的元素（通过文本定位）
    // 筛选栏包含：状态/项目/原则类型/标签/层级 等文字
    const allEls = Array.from(document.querySelectorAll('*'));
    let seen = new Set();

    for (const el of allEls) {
      if (seen.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (el.children.length > 5) continue; // 太深的不看
      seen.add(el);

      const cs = window.getComputedStyle(el);
      const text = el.textContent?.trim().replace(/\s+/g, ' ').substring(0, 30) || '';
      const h = Math.round(r.height * 10) / 10;
      const w = Math.round(r.width * 10) / 10;

      // 高宽比像 filter chip 的（高 28-32px 或 35-40px）
      if (h >= 26 && h <= 44 && w >= 60) {
        R.filterChips.push({
          text: text.substring(0, 25),
          height: h,
          width: w,
          padding: {
            top: Math.round(parseFloat(cs.paddingTop) * 10) / 10,
            right: Math.round(parseFloat(cs.paddingRight) * 10) / 10,
            bottom: Math.round(parseFloat(cs.paddingBottom) * 10) / 10,
            left: Math.round(parseFloat(cs.paddingLeft) * 10) / 10,
          },
          borderRadius: Math.round(parseFloat(cs.borderRadius) * 10) / 10,
          fontSize: Math.round(parseFloat(cs.fontSize) * 10) / 10,
          className: el.className.substring(0, 80),
        });
      }

      // 提取 padding 值（所有有明确 padding 的元素）
      const pt = parseFloat(cs.paddingTop);
      const pr = parseFloat(cs.paddingRight);
      const pb = parseFloat(cs.paddingBottom);
      const pl = parseFloat(cs.paddingLeft);
      if ((pt + pr + pb + pl) > 0 && h > 20) {
        R.padding.push({
          text: text.substring(0, 20),
          height: h,
          padding: { top: pt, right: pr, bottom: pb, left: pl },
          borderRadius: Math.round(parseFloat(cs.borderRadius) * 10) / 10,
          className: el.className.substring(0, 80),
        });
      }
    }

    return R;
  });

  await browser.close();
  return result;
}

async function main() {
  const refUrl = 'http://localhost:45217/principles';
  const implUrl = 'http://localhost:5173/principles';

  console.log('🔍 提取参考设计...');
  const ref = await extractFilterChips(refUrl, '参考设计');
  console.log(`   rootFontSize: ${ref.meta.rootFontSize}`);
  console.log(`   filterChips: ${ref.filterChips.length} 个`);

  console.log('\n🔍 提取实现...');
  const impl = await extractFilterChips(implUrl, '实现');
  console.log(`   rootFontSize: ${impl.meta.rootFontSize}`);
  console.log(`   filterChips: ${impl.filterChips.length} 个`);

  // 对比
  console.log('\n📊 系统级差异：');
  if (ref.meta.rootFontSizePx !== impl.meta.rootFontSizePx) {
    const ratio = (impl.meta.rootFontSizePx / 16).toFixed(3);
    console.log(`   ⚠️  rootFontSize 不一致：ref=${ref.meta.rootFontSize} impl=${impl.meta.rootFontSize}`);
    console.log(`   影响：impl 的 rem 类实际值为设计稿的 ${(ratio * 100).toFixed(1)}%`);
    console.log(`   压缩比例：${((1 - impl.meta.rootFontSizePx/16) * 100).toFixed(1)}%`);
  } else {
    console.log('   ✅ rootFontSize 一致');
  }

  // 关键 padding 对比（找设计稿要求的 px-7=28px 区域）
  console.log('\n📊 Padding 对比（rem 压缩影响）：');

  // 找接近 28px 左右 padding 的元素（px-7 的特征）
  const ref28px = ref.padding.filter(p =>
    Math.abs(p.padding.right - 28) < 3 || Math.abs(p.padding.left - 28) < 3
  );
  const impl28px = impl.padding.filter(p =>
    Math.abs(p.padding.right - 28) < 3 || Math.abs(p.padding.left - 28) < 3
  );

  console.log('\n   参考设计 padding≈28px 的元素：');
  ref28px.slice(0, 3).forEach(p => {
    console.log(`     "${p.text}" h=${p.height}px padding=${JSON.stringify(p.padding)}`);
  });

  console.log('\n   实现 padding≈28px 的元素：');
  impl28px.slice(0, 3).forEach(p => {
    console.log(`     "${p.text}" h=${p.height}px padding=${JSON.stringify(p.padding)}`);
  });

  // rem 压缩影响表
  const ref14 = ref.meta.rootFontSizePx;
  const impl14 = impl.meta.rootFontSizePx;
  console.log('\n📊 rem 压缩对照表：');
  console.log('   | Tailwind类 | 设计稿px | 16px-root映射 | 实际值(ref=' + ref14 + 'px) | 实际值(impl=' + impl14 + 'px) |');
  console.log('   |------------|---------|--------------|------------------|------------------|');
  [
    ['px-7', 28, 1.75],
    ['py-4', 16, 1],
    ['pb-10', 40, 2.5],
    ['pt-4', 16, 1],
    ['text-xl', 20, 1.25],
    ['text-2xl', 24, 1.5],
  ].forEach(([tw, px, rem]) => {
    const refActual = Math.round(rem * ref14 * 10) / 10;
    const implActual = Math.round(rem * impl14 * 10) / 10;
    const diff = Math.round((implActual - px) * 10) / 10;
    const marker = diff < 0 ? `❌ ${diff}px` : (diff > 0 ? `↑ +${diff}px` : '✅');
    console.log(`   | ${tw} | ${px}px | ${rem}rem | ${refActual}px | ${implActual}px | ${marker}`);
  });

  // 输出 LLM 用的替换建议
  if (impl.meta.rootFontSizePx !== 16) {
    console.log('\n💡 LLM 替换映射建议：');
    const ratio = impl.meta.rootFontSizePx / 16;
    [
      ['px-7', 'px-[28px]'],
      ['py-4', 'py-[16px]'],
      ['pb-10', 'pb-[40px]'],
      ['pt-4', 'pt-[16px]'],
      ['text-xl', 'text-[20px]'],
      ['text-2xl', 'text-[24px]'],
    ].forEach(([old, replacement]) => {
      console.log(`   "${old}": "${replacement}"`);
    });
  }
}

main().catch(console.error);
