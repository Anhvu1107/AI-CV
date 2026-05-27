const STORAGE_KEY = "first5_microservice_os_v1";

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored || typeof stored !== "object") {
      return { settings: {}, leads: [], places: [] };
    }
    return {
      settings: stored.settings || {},
      leads: Array.isArray(stored.leads) ? stored.leads : [],
      places: Array.isArray(stored.places) ? stored.places : []
    };
  } catch {
    return { settings: {}, leads: [], places: [] };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createId() {
  return window.crypto && window.crypto.randomUUID
    ? window.crypto.randomUUID()
    : `customer-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function $(selector) {
  return document.querySelector(selector);
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const state = loadState();
  const name = $("#customerName").value.trim();
  const contact = $("#customerContact").value.trim();
  const targetRole = $("#targetRole").value.trim();
  const requestType = $("#requestType").value;
  const material = $("#customerMaterial").value.trim();
  const deadline = $("#customerDeadline").value.trim();

  state.leads.unshift({
    id: createId(),
    createdAt: new Date().toISOString(),
    leadName: name,
    source: "Trang khách hàng",
    need: `${requestType} cho ${targetRole}`,
    status: "Mới",
    quotedAmount: 5,
    paidAmount: 0,
    nextAction: "Liên hệ khách, xác nhận phạm vi và gửi hướng dẫn thanh toán theo cách nền tảng cho phép.",
    notes: [
      `Liên hệ: ${contact}`,
      `Hạn chót: ${deadline || "Chưa ghi"}`,
      `Tài liệu/ghi chú của khách: ${material}`
    ].join("\n")
  });

  saveState(state);
  form.reset();
  const status = $("#formStatus");
  status.textContent = "Yêu cầu đã được lưu. Mình sẽ xác nhận phạm vi trước khi bắt đầu.";
  status.className = "form-status success";
}

document.addEventListener("DOMContentLoaded", () => {
  $("#customerRequestForm").addEventListener("submit", handleSubmit);
});
