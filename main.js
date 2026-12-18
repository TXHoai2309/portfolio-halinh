// Portfolio Lê Hà Linh: hiện dần khi cuộn, thanh tiến độ, đánh dấu mục và dự án đang xem, phóng to ảnh.
(() => {
  const giam = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Hiện dần các khối khi cuộn tới ----------
  const rv = document.querySelectorAll(".rv");
  rv.forEach((el) => {
    const anh = [...el.parentElement.children].filter((c) => c.classList.contains("rv"));
    el.style.setProperty("--tre", Math.min(anh.indexOf(el), 5) * 0.08 + "s");
  });
  const hienHet = () => rv.forEach((el) => el.classList.add("hien"));
  setTimeout(hienHet, 1500); // an toàn: dù hiệu ứng không chạy, sau 1,5 giây mọi thứ đều hiện
  if (location.hash || giam || !("IntersectionObserver" in window)) hienHet();
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("hien"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    rv.forEach((el) => io.observe(el));
  }

  // ---------- Đếm số ở dải số liệu ----------
  if (!giam) document.querySelectorAll(".so-lieu b").forEach((b, n) => {
    const dich = +b.textContent, bd = performance.now() + 400 + n * 100;
    b.textContent = "0";
    const buoc = (t) => {
      const p = Math.min(1, Math.max(0, (t - bd) / 900));
      b.textContent = Math.round(dich * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(buoc);
    };
    requestAnimationFrame(buoc);
    setTimeout(() => (b.textContent = dich), 2600); // chốt an toàn: luôn về đúng số
  });

  // ---------- Ánh sáng trong thẻ theo chuột ----------
  if (!giam && matchMedia("(hover: hover)").matches) {
    const SANG = ".qt, .kn, .the, .so-lieu div, .tt3>div, .buoc li, .nguon>div, .nt>div, .dc, .tk3>div, .rut-ra li, .cam-on";
    document.querySelectorAll(SANG).forEach((el) => el.classList.add("sang"));
    let cho = false, x = 0, y = 0, the = null;
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      the = e.target.closest && e.target.closest(".sang");
      if (!cho) {
        cho = true;
        requestAnimationFrame(() => {
          if (the) {
            const r = the.getBoundingClientRect();
            the.style.setProperty("--mx", x - r.left + "px");
            the.style.setProperty("--my", y - r.top + "px");
          }
          cho = false;
        });
      }
    }, { passive: true });
  }

  // ---------- Mở đúng chỗ khi link có #… (ảnh tải chậm có thể làm lệch) ----------
  if (location.hash && !/^#b[1-6]$/.test(location.hash)) {
    const den = () => { const t = document.querySelector(location.hash); t && t.scrollIntoView(); };
    addEventListener("load", den);
  }

  // ---------- Thanh tiến độ, mục menu và dự án đang xem ----------
  const tienDo = document.querySelector(".tien-do");
  const links = [...document.querySelectorAll(".menu nav a")];
  const nhom = { gt: "gt", bt: "bt", tk: "tk" };
  const muc = Object.keys(nhom).map((id) => document.getElementById(id)).filter(Boolean);
  const capNhat = () => {
    const h = document.documentElement;
    tienDo.style.setProperty("--p", (scrollY / Math.max(1, h.scrollHeight - innerHeight)) * 100 + "%");
    let hien = null;
    for (const s of muc) if (s.getBoundingClientRect().top < 180) hien = nhom[s.id];
    if (innerHeight + scrollY >= h.scrollHeight - 4) hien = "tk";
    links.forEach((a) => a.classList.toggle("dang", a.getAttribute("href") === "#" + hien));
  };
  addEventListener("scroll", capNhat, { passive: true });
  addEventListener("resize", capNhat);
  capNhat();


  // ---------- Popup dự án ----------
  const pop = document.getElementById("pop");
  const than = pop.querySelector(".pop-than");
  const ten = pop.querySelector(".pop-ten");
  const kho = document.querySelector(".kho-da");
  let dangMo = null, tuThe = null;
  const moDuAn = (k, giuCuon) => {
    const a = document.getElementById("b" + k);
    if (!a) return;
    if (dangMo) kho.appendChild(dangMo);
    const cu = soDangMo();
    a.classList.remove("sau", "truoc");
    if (cu) { void a.offsetWidth; a.classList.add(k > cu ? "sau" : "truoc"); }
    than.appendChild(a);
    dangMo = a;
    ten.textContent = "Dự án 0" + k + " · " + a.querySelector("h3").textContent;
    pop.querySelector(".pop-lui").disabled = k <= 1;
    pop.querySelector(".pop-toi").disabled = k >= 6;
    if (!giuCuon) than.scrollTop = 0;
    if (pop.hidden) {
      pop.hidden = false;
      document.body.style.overflow = "hidden";
      pop.querySelector(".pop-dong").focus();
    }
    history.replaceState(null, "", "#b" + k);
  };
  const dongDuAn = () => {
    if (!dangMo) return;
    kho.appendChild(dangMo);
    dangMo = null;
    pop.hidden = true;
    document.body.style.overflow = "";
    history.replaceState(null, "", "#bt");
    tuThe && tuThe.focus();
  };
  const soDangMo = () => (dangMo ? +dangMo.id.slice(1) : 0);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const m = a.getAttribute("href").match(/^#b([1-6])$/);
    if (m) {
      e.preventDefault();
      if (!dangMo) tuThe = a;
      moDuAn(+m[1]);
    } else if (dangMo && a.closest("#pop")) {
      dongDuAn(); // link ra ngoài popup, ví dụ "Tổng kết →"
    }
  });
  pop.querySelector(".pop-dong").onclick = dongDuAn;
  pop.querySelector(".pop-lui").onclick = () => moDuAn(soDangMo() - 1);
  pop.querySelector(".pop-toi").onclick = () => moDuAn(soDangMo() + 1);
  pop.addEventListener("click", (e) => { if (e.target === pop) dongDuAn(); });
  document.addEventListener("keydown", (e) => {
    if (!dangMo || !document.getElementById("hop").hidden) return;
    if (e.key === "Escape") dongDuAn();
    else if (e.key === "ArrowLeft" && soDangMo() > 1) moDuAn(soDangMo() - 1);
    else if (e.key === "ArrowRight" && soDangMo() < 6) moDuAn(soDangMo() + 1);
  });
  const mHash = location.hash.match(/^#b([1-6])$/);
  if (mHash) moDuAn(+mHash[1]);

  // ---------- Phóng to ảnh ----------
  const hop = document.getElementById("hop");
  const lon = hop.querySelector("img");
  const chu = hop.querySelector("figcaption");
  const dem = hop.querySelector(".dem");
  let ds = [], i = 0, quayVe = null;
  const xem = (k) => {
    i = (k + ds.length) % ds.length;
    const a = ds[i];
    lon.src = a.currentSrc || a.src;
    lon.alt = a.alt || "";
    const fc = a.closest("figure") && a.closest("figure").querySelector("figcaption");
    chu.textContent = fc ? fc.textContent : a.alt || "";
    dem.textContent = ds.length > 1 ? `${i + 1} / ${ds.length}` : "";
  };
  const dong = () => { hop.hidden = true; document.body.style.overflow = ""; quayVe && quayVe.focus(); };
  const mo = (img) => {
    const vung = img.closest("[data-nhom]") || img.closest("article, section");
    ds = [...vung.querySelectorAll("img[data-zoom]")];
    quayVe = img;
    xem(ds.indexOf(img));
    hop.hidden = false;
    document.body.style.overflow = "hidden";
    hop.querySelector(".dong").focus();
  };
  document.addEventListener("click", (e) => {
    const img = e.target.closest("img[data-zoom]");
    if (img && !hop.contains(img)) mo(img);
  });
  hop.querySelector(".dong").onclick = dong;
  hop.querySelector(".lui").onclick = () => xem(i - 1);
  hop.querySelector(".toi").onclick = () => xem(i + 1);
  hop.addEventListener("click", (e) => { if (e.target === hop) dong(); });
  document.addEventListener("keydown", (e) => {
    if (hop.hidden) return;
    if (e.key === "Escape") dong();
    else if (e.key === "ArrowLeft") xem(i - 1);
    else if (e.key === "ArrowRight") xem(i + 1);
  });
  document.querySelectorAll("img[data-zoom]").forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Phóng to ảnh" + (img.alt ? ": " + img.alt : ""));
    img.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mo(img); } });
  });
})();
