/* ============================================================
   DouYinSparkFlow · 液态玻璃滑行胶囊（LiquidGlassNavBar 移植）
   - 玻璃凸起胶囊在 tab 间弹簧滑行（transform 过渡，仅合成器属性）
   - 按压拟态：按下铺开+压扁+受压亮光，松手果冻回弹
   - 位置同步：active 变化（MutationObserver）/ 窗口 resize / 容器变形
   依赖 glass.css（.glass-pill 样式与过渡曲线）。
   ============================================================ */
(function () {
  "use strict";

  var tabs = document.getElementById("tabs");
  if (!tabs) return;

  var pill = document.createElement("span");
  pill.className = "glass-pill no-anim";
  pill.setAttribute("aria-hidden", "true");
  tabs.appendChild(pill);

  function activeBtn() {
    return tabs.querySelector("button[data-tab].active") || tabs.querySelector("button[data-tab]");
  }

  function place(animate) {
    var b = activeBtn();
    if (!b) return;
    if (!animate) {
      pill.classList.add("no-anim");
      // 强制回流后再恢复过渡，保证初始定位不飘
      void pill.offsetWidth;
    }
    pill.style.width = b.offsetWidth + "px";
    pill.style.height = b.offsetHeight + "px";
    pill.style.setProperty("--gx", b.offsetLeft + "px");
    pill.style.setProperty("--gy", b.offsetTop + "px");
    if (!animate) {
      void pill.offsetWidth;
      pill.classList.remove("no-anim");
    }
  }

  /* --- 位置同步：active 类变化（app.js switchTab 会 toggle） --- */
  var mo = new MutationObserver(function () { place(true); });
  mo.observe(tabs, { subtree: true, attributes: true, attributeFilter: ["class"] });

  /* --- 尺寸变化：窗口 resize / 侧栏折叠 / 字体加载 --- */
  window.addEventListener("resize", function () { place(false); });
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { place(false); });
    ro.observe(tabs);
    var b0 = activeBtn();
    if (b0) ro.observe(b0);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { place(false); });
  }

  /* --- 按压拟态（LiquidGlassNavBar：scaleX +0.10 / scaleY -0.13） --- */
  var pressTimer = null;
  function pressOn() {
    if (pressTimer) clearTimeout(pressTimer);
    pill.classList.add("pressing");
  }
  function pressOff() {
    if (pressTimer) clearTimeout(pressTimer);
    // 130ms 后松手 → CSS 过渡回弹（果冻感）
    pressTimer = setTimeout(function () { pill.classList.remove("pressing"); }, 130);
  }
  tabs.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button[data-tab]")) pressOn();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
    tabs.addEventListener(ev, pressOff);
  });

  /* --- 初始定位（同步执行，不等过渡） --- */
  place(false);
})();
