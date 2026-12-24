/* ============================================
   热浪快厨 HotWave Kitchen - 全站脚本
   功能：JS 导航、响应式菜单、滚动效果、
        菜单筛选、回到顶部、滚动淡入、
        中英双语切换、顾客反馈表单验证
   ============================================ */

(function () {
  "use strict";

  /* ---------- 1. 移动端导航开关（JS 实现导航） ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var opened = links.classList.toggle("open");
      toggle.classList.toggle("open", opened);
      toggle.setAttribute("aria-expanded", opened ? "true" : "false");
    });

    // 点击菜单项后自动收起
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.classList.remove("open");
      });
    });
  }

  /* ---------- 2. 导航栏当前页面高亮（JS 实现导航） ----------
     兼容两种目录结构：根目录 index.html 与 html/ 子目录下的页面，
     用文件名（basename）比较，不受所在文件夹影响。 */
  var current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").split("/").pop();
    if (href === current || (current === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  /* ---------- 3. 滚动时导航栏阴影 + 回到顶部按钮 ---------- */
  var navbar = document.querySelector(".navbar");
  var toTop = document.querySelector(".to-top");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (navbar) navbar.classList.toggle("scrolled", y > 10);
    if (toTop) toTop.classList.toggle("show", y > 420);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 4. 滚动淡入动画（含兜底） ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  function revealAll() {
    revealItems.forEach(function (el) {
      el.classList.add("visible");
      // 内联兜底：即使过渡/观察器异常也保证最终可见
      el.style.opacity = "1";
      el.style.translate = "none";
    });
  }

  if ("IntersectionObserver" in window && revealItems.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(function (el) { io.observe(el); });

    // 兜底：2 秒后仍未显示的内容直接全部显示
    window.setTimeout(revealAll, 2000);
    window.addEventListener("load", function () {
      window.setTimeout(revealAll, 2000);
    });
  } else {
    revealAll();
  }

  /* ---------- 5. 菜单页分类筛选 ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var menuCards = document.querySelectorAll("[data-category]");

  if (filterBtns.length && menuCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");

        var cat = btn.getAttribute("data-filter");
        menuCards.forEach(function (card) {
          var match = cat === "all" || card.getAttribute("data-category") === cat;
          card.style.display = match ? "" : "none";
        });
      });
    });
  }

  /* ---------- 6. 页脚年份自动更新 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 7. 中英双语切换 ---------- */
  // 页面中所有需要翻译的元素带 data-en 属性（值为英文，可含简单 HTML），
  // input / textarea 额外支持 data-en-ph 翻译 placeholder。
  var langBtn = document.getElementById("langBtn");
  var lang = "zh";

  try {
    lang = window.localStorage.getItem("hw-lang") || "zh";
  } catch (e) {
    lang = "zh";
  }

  function applyLang(next) {
    lang = next;

    document.querySelectorAll("[data-en]").forEach(function (el) {
      if (!el.hasAttribute("data-zh")) {
        el.setAttribute("data-zh", el.innerHTML);
      }
      el.innerHTML = (next === "en") ? el.getAttribute("data-en") : el.getAttribute("data-zh");
    });

    document.querySelectorAll("[data-en-ph]").forEach(function (el) {
      if (!el.hasAttribute("data-zh-ph")) {
        el.setAttribute("data-zh-ph", el.getAttribute("placeholder") || "");
      }
      el.setAttribute("placeholder",
        (next === "en") ? el.getAttribute("data-en-ph") : el.getAttribute("data-zh-ph"));
    });

    document.documentElement.lang = (next === "en") ? "en" : "zh-CN";

    // 页面标题切换
    if (!document.documentElement.hasAttribute("data-zh-title")) {
      document.documentElement.setAttribute("data-zh-title", document.title);
    }
    if (next === "en" && document.documentElement.hasAttribute("data-en-title")) {
      document.title = document.documentElement.getAttribute("data-en-title");
    } else {
      document.title = document.documentElement.getAttribute("data-zh-title");
    }

    // 语言按钮自身文案
    if (langBtn) {
      langBtn.textContent = (next === "en") ? "中文" : "EN";
    }

    try {
      window.localStorage.setItem("hw-lang", next);
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(lang === "en" ? "zh" : "en");
    });
  }

  // 初始应用（默认中文，若有保存的偏好则跟随）
  if (lang === "en") {
    applyLang("en");
  } else if (langBtn) {
    langBtn.textContent = "EN";
  }

  /* ---------- 8. 顾客反馈表单验证 ---------- */
  var form = document.getElementById("feedbackForm");

  if (form) {
    var msgBox = document.getElementById("formMsg");

    function showMsg(type, zhText, enText) {
      if (!msgBox) return;
      msgBox.className = "form-msg " + type;
      msgBox.textContent = (document.documentElement.lang === "en") ? enText : zhText;
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();

      var name = form.querySelector("#fbName");
      var contact = form.querySelector("#fbContact");
      var type = form.querySelector('input[name="fbType"]:checked');
      var rating = form.querySelector('input[name="fbRating"]:checked');
      var content = form.querySelector("#fbContent");
      var agree = form.querySelector("#fbAgree");

      if (!name.value.trim()) {
        showMsg("error", "请填写您的姓名。", "Please enter your name.");
        name.focus();
        return;
      }
      if (!contact.value.trim()) {
        showMsg("error", "请留下手机号或邮箱，方便我们回复您。", "Please leave a phone number or email so we can reply.");
        contact.focus();
        return;
      }
      if (!type) {
        showMsg("error", "请选择反馈类型。", "Please choose a feedback type.");
        return;
      }
      if (!content.value.trim() || content.value.trim().length < 10) {
        showMsg("error", "反馈内容至少 10 个字，请具体描述您的建议或问题。", "Please write at least 10 characters describing your suggestion or issue.");
        content.focus();
        return;
      }
      if (!agree.checked) {
        showMsg("error", "请先勾选同意条款。", "Please agree to the terms before submitting.");
        return;
      }

      // 静态演示站点：无后端接口，仅做前端校验与提示
      showMsg(
        "ok",
        "提交成功！感谢您的反馈（演示站点，数据仅在本地校验，未发送到服务器）。我们会在 1-2 个工作日内回复。",
        "Submitted successfully! Thank you for your feedback (demo site: data is validated locally only and not sent to a server). We will reply within 1-2 business days."
      );
      form.reset();
    });
  }
})();
