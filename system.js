const STORAGE_KEY = "syndicate_bank_state_v1";

const FALLBACK_DATA = {
  defaultMember: {
    title: "عضو جديد",
    balance: 2500
  },
  items: [
    {
      id: "title-commander",
      name: "لقب قائد المجلس",
      category: "leadership",
      categoryLabel: "قيادة",
      icon: "👑",
      price: 1200,
      description: "لقب قيادي بارز يمنح حضورك هيبة خاصة ويُحدّث هويتك فوراً."
    },
    {
      "id": "title-sovereign",
      name: "لقب صاحب السيادة",
      category: "elite",
      categoryLabel: "نخبة",
      icon: "⚜️",
      price: 850,
      description: "بطاقة نخبة مصممة للأعضاء الأكثر تأثيراً وتفاعلاً داخل النقابة."
    },
    {
      id: "title-strategist",
      name: "لقب مهندس القرار",
      category: "leadership",
      categoryLabel: "قيادة",
      icon: "◈",
      price: 700,
      description: "يعبّر عن الرؤية والتخطيط ويغيّر لقبك إلى صياغة مميزة."
    },
    {
      id: "title-vanguard",
      name: "لقب طليعة الصف",
      category: "special",
      categoryLabel: "خاص",
      icon: "✦",
      price: 450,
      description: "خيار مثالي لتجديد لقبك بأسلوب أنيق وبتكلفة متوازنة."
    }
  ]
};

let dbItems = [];
let activeFilter = "all";
let selectedItem = null;

// تحميل أو تهيئة حالة البنك والعضو
function loadBankState(defaultMember) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.warn("تعذر قراءة التخزين المحلي:", err);
  }

  const initialState = {
    title: defaultMember.title,
    balance: defaultMember.balance,
    transactions: [
      {
        id: "init-1",
        type: "deposit",
        label: "رصيد افتتاحي لحساب العضو",
        amount: defaultMember.balance,
        date: new Date().toLocaleString("ar-EG")
      }
    ]
  };
  saveBankState(initialState);
  return initialState;
}

function saveBankState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// جلب قاعدة البيانات
async function loadDatabase() {
  try {
    const res = await fetch("./database.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP error");
    const data = await res.json();
    return data;
  } catch {
    return FALLBACK_DATA;
  }
}

// تحديث عرض اللقب والرصيد في الواجهة
function syncHUD() {
  const state = loadBankState(FALLBACK_DATA.defaultMember);
  const formattedBalance = `${Number(state.balance).toLocaleString("ar-EG")} نقطة`;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("currentTitleDisplay", state.title);
  setText("currentBalanceDisplay", formattedBalance);
  setText("drawerTitle", state.title);
  setText("drawerBalance", Number(state.balance).toLocaleString("ar-EG"));
}

// رسم كروت المتجر
function renderShopCards() {
  const grid = document.getElementById("shopGrid");
  if (!grid) return;

  const filtered =
    activeFilter === "all"
      ? dbItems
      : dbItems.filter((item) => item.category === activeFilter);

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="shop-card reveal visible" data-id="${item.id}" tabindex="0" role="button" aria-label="شراء ${item.name}">
        <div>
          <div class="card-top">
            <div class="card-icon" aria-hidden="true">${item.icon}</div>
            <span class="card-badge">${item.categoryLabel}</span>
          </div>
          <h3 class="card-title">${item.name}</h3>
          <p class="card-desc">${item.description}</p>
        </div>
        <div class="card-footer">
          <span class="card-price">${Number(item.price).toLocaleString("ar-EG")} نقطة</span>
          <span class="card-cta">اختيار اللقب ←</span>
        </div>
      </article>
    `
    )
    .join("");

  // تأثير تتبع الماوس وفتح نافذة الشراء
  grid.querySelectorAll(".shop-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });

    const openHandler = () => {
      const item = dbItems.find((i) => i.id === card.dataset.id);
      if (item) openPurchaseModal(item);
    };

    card.addEventListener("click", openHandler);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHandler();
      }
    });
  });
}

// فتح نافذة تغيير اللقب والخصم
function openPurchaseModal(item) {
  selectedItem = item;
  const state = loadBankState(FALLBACK_DATA.defaultMember);

  document.getElementById("modalCategory").textContent = item.categoryLabel;
  document.getElementById("modalTitle").textContent = item.name;
  document.getElementById("modalDesc").textContent = item.description;
  document.getElementById("modalPrice").textContent = `${Number(item.price).toLocaleString("ar-EG")} نقطة`;

  const oldInput = document.getElementById("oldTitleInput");
  const newInput = document.getElementById("newTitleInput");
  const feedback = document.getElementById("formFeedback");

  oldInput.value = state.title || "";
  newInput.value = "";
  feedback.textContent = "";

  document.getElementById("purchaseModal").classList.add("open");
  newInput.focus();
}

function closePurchaseModal() {
  document.getElementById("purchaseModal").classList.remove("open");
  selectedItem = null;
}

// إشعار عائم
function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

// تهيئة الأحداث
function bindEvents() {
  // القائمة الجانبية (الثلاث شرط)
  const menuBtn = document.getElementById("menuToggle");
  const drawer = document.getElementById("sideDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const closeDrawer = document.getElementById("closeDrawer");

  const setDrawer = (open) => {
    drawer.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };

  menuBtn?.addEventListener("click", () => setDrawer(true));
  closeDrawer?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));
  drawer?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setDrawer(false));
  });

  // الفلاتر
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderShopCards();
    });
  });

  // إغلاق المودال
  document.getElementById("closeModal")?.addEventListener("click", closePurchaseModal);
  document.getElementById("purchaseModal")?.addEventListener("click", (e) => {
    if (e.target.id === "purchaseModal") closePurchaseModal();
  });

  // إرسال نموذج تغيير اللقب والخصم
  document.getElementById("titleChangeForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    const oldTitle = document.getElementById("oldTitleInput").value.trim();
    const newTitle = document.getElementById("newTitleInput").value.trim();
    const feedback = document.getElementById("formFeedback");
    const state = loadBankState(FALLBACK_DATA.defaultMember);

    if (!oldTitle || !newTitle) {
      feedback.textContent = "يرجى إدخال اللقب القديم واللقب الجديد.";
      return;
    }

    if (oldTitle.toLowerCase() === newTitle.toLowerCase()) {
      feedback.textContent = "اللقب الجديد يجب أن يختلف عن اللقب القديم.";
      return;
    }

    if (state.balance < selectedItem.price) {
      feedback.textContent = `رصيدك الحالي (${Number(state.balance).toLocaleString("ar-EG")}) غير كافٍ لإتمام العملية.`;
      return;
    }

    // خصم المبلغ وتحديث اللقب وتسجيل العملية
    state.balance -= selectedItem.price;
    state.title = newTitle;
    state.transactions.unshift({
      id: `tx-${Date.now()}`,
      type: "withdraw",
      label: `تغيير اللقب من (${oldTitle}) إلى (${newTitle}) — ${selectedItem.name}`,
      amount: selectedItem.price,
      date: new Date().toLocaleString("ar-EG")
    });

    saveBankState(state);
    syncHUD();
    closePurchaseModal();
    showToast(`تم خصم ${Number(selectedItem.price).toLocaleString("ar-EG")} نقطة وتحديث لقبك إلى "${newTitle}"`);
  });

  // مراقبة ظهور العناصر عند التمرير
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// تشغيل النظام
document.addEventListener("DOMContentLoaded", async () => {
  const data = await loadDatabase();
  dbItems = data.items || FALLBACK_DATA.items;
  loadBankState(data.defaultMember || FALLBACK_DATA.defaultMember);
  syncHUD();
  renderShopCards();
  bindEvents();
});
