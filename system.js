const products = {
  rename: { title: "تغيير اللقب", description: "أدخل لقبك الحالي والجديد لمراجعة طلب التغيير.", price: 250 },
  frame: { title: "إطار الملف الشخصي", description: "اختر هذا العنصر لإضافة إطار مميز إلى ملفك.", price: 180 },
  badge: { title: "شارة مميزة", description: "شارة خاصة تمنح ملفك حضورًا مختلفًا.", price: 320 },
  color: { title: "لون الاسم", description: "خصص لون اسمك داخل واجهة النقابة.", price: 140 }
};

const modal = document.querySelector("#purchaseModal");
const toast = document.querySelector("#toast");
let activeProduct = null;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

document.querySelectorAll(".buy-button").forEach(button => {
  button.addEventListener("click", () => {
    activeProduct = products[button.dataset.product];
    if (!activeProduct) return;
    document.querySelector("#modalTitle").textContent = activeProduct.title;
    document.querySelector("#modalDescription").textContent = activeProduct.description;
    document.querySelector("#modalPrice").textContent = `${activeProduct.price} نقطة`;
    const renameFields = document.querySelectorAll("#oldName, #newName");
    renameFields.forEach(field => field.closest("label")?.classList.toggle("hidden", button.dataset.product !== "rename"));
    renameFields.forEach(field => field.style.display = button.dataset.product === "rename" ? "block" : "none");
    document.querySelectorAll("#purchaseForm label").forEach(label => label.style.display = button.dataset.product === "rename" ? "block" : "none");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}
document.querySelector("#modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

document.querySelector("#purchaseForm").addEventListener("submit", event => {
  event.preventDefault();
  const oldName = document.querySelector("#oldName").value.trim();
  const newName = document.querySelector("#newName").value.trim();
  if (activeProduct?.title === "تغيير اللقب" && (!oldName || !newName || oldName === newName)) {
    showToast("تأكد من إدخال لقبين مختلفين.");
    return;
  }
  closeModal();
  event.target.reset();
  showToast("تم تجهيز طلبك التجريبي. اربط المنصة بالخادم لتفعيل الشراء.");
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".product-card").forEach(card => {
      card.classList.toggle("hidden", button.dataset.filter !== "all" && card.dataset.category !== button.dataset.filter);
    });
  });
});

document.querySelector("#menuToggle").addEventListener("click", () => {
  document.querySelector("#mobileMenu").classList.toggle("open");
});

document.querySelectorAll("#mobileMenu a").forEach(link => link.addEventListener("click", () => {
  document.querySelector("#mobileMenu").classList.remove("open");
}));
