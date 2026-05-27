const STORAGE_KEY = "first5_microservice_os_v1";
const CHECK_KEY_PREFIX = "first5_daily_checks_";

const defaultState = {
  settings: {
    sellerName: "Tên của bạn",
    serviceType: "cv",
    targetCustomer: "sinh viên Việt Nam và ứng viên ít kinh nghiệm đang ứng tuyển bằng tiếng Anh",
    starterPrice: "$5",
    turnaround: "24 giờ",
    languageAngle: "chỉnh tiếng Anh cho CV, giải thích thân thiện bằng tiếng Việt"
  },
  leads: [],
  places: []
};

const serviceLabels = {
  cv: "đánh giá CV cho ứng tuyển tiếng Anh",
  linkedin: "đánh giá ấn tượng đầu tiên cho LinkedIn",
  bundle: "đánh giá nhanh CV kèm LinkedIn"
};

const dailyTasks = [
  ["Kiểm tra nơi được phép đăng", "Tìm 2 nhóm, luồng quảng bá hoặc bài viết cho phép đăng dịch vụ. Đọc luật trước khi soạn bài."],
  ["Đăng 1 bài đã duyệt", "Dùng một bài bán hàng đã tạo, sửa lại cho tự nhiên, rồi tự đăng thủ công ở nơi cho phép."],
  ["Để lại 3 bình luận hữu ích", "Trả lời câu hỏi về CV, tìm việc, thực tập hoặc LinkedIn. Không chào bán nếu người đó chưa hỏi."],
  ["Trả lời khách tiềm năng ấm", "Chỉ dùng mẫu tin nhắn cho người đã bình luận, đã hỏi hoặc đã cho phép trao đổi."],
  ["Ghi lại mọi khách tiềm năng", "Thêm nguồn, trạng thái, báo giá, số tiền đã trả và bước tiếp theo trong tab Khách tiềm năng."],
  ["Cải thiện một bằng chứng năng lực", "Chỉnh một mẫu năng lực, đoạn trước/sau hoặc mẫu giao hàng."],
  ["Chỉ yêu cầu thanh toán sau khi rõ phạm vi", "Xác nhận sản phẩm giao, hạn chót và luật thanh toán trước khi nhận tiền."]
].map(([title, detail]) => ({ title, detail }));

const sevenDayPlan = [
  ["Ngày 1", "Khởi động", "Tạo lời chào bán, làm 3 mẫu demo, đăng một lần ở nơi được phép và không nhắn ai trước nếu họ chưa phản hồi."],
  ["Ngày 2", "Tạo hội thoại ấm", "Để lại 5 bình luận hữu ích trong thảo luận về việc làm/CV và trả lời người quan tâm bằng mẫu chốt phạm vi."],
  ["Ngày 3", "Làm rõ bằng chứng", "Biến mẫu tốt nhất thành Google Doc hoặc ảnh đơn giản, rồi đăng một ví dụ trước/sau ngắn."],
  ["Ngày 4", "Làm mới lời chào bán", "Chỉnh tiêu đề và dòng đầu theo phản ứng của mọi người. Giữ gói $5 thật rõ."],
  ["Ngày 5", "Xin giới thiệu trực tiếp", "Hỏi 5 bạn bè/bạn học xem họ có biết ai cần đánh giá nhanh CV $5 không. Không gây áp lực."],
  ["Ngày 6", "Chốt một đơn", "Nhắn lại khách tiềm năng ấm, nhắc lại sản phẩm giao, nhận tiền qua cách được phép và giao nhanh."],
  ["Ngày 7", "Biến thành vòng lặp", "Ghi lại điều hiệu quả, giữ bài đăng tốt nhất và xin đánh giá trung thực nếu luật nền tảng cho phép."]
].map(([day, title, detail]) => ({ day, title, detail }));

const starterPlaces = [
  {
    placeName: "Trang LinkedIn cá nhân",
    placeUrl: "https://www.linkedin.com/",
    ruleStatus: "Hợp lệ",
    bestAction: "Đăng từ profile thật của bạn và trả lời bình luận chuyên nghiệp",
    lastPosted: "",
    notes: "Dùng danh tính thật. Tránh gửi tin nhắn quảng bá lặp lại."
  },
  {
    placeName: "Group Facebook việc làm/CV",
    placeUrl: "",
    ruleStatus: "Cần kiểm tra trước",
    bestAction: "Đọc luật nhóm, chỉ dùng luồng quảng bá nếu được phép",
    lastPosted: "",
    notes: "Không đăng hàng loạt cùng một tin ở nhiều group."
  },
  {
    placeName: "Gian hàng Fiverr",
    placeUrl: "https://www.fiverr.com/",
    ruleStatus: "Hợp lệ",
    bestAction: "Tạo gian hàng $5 rõ ràng và giữ tin nhắn/thanh toán trong Fiverr",
    lastPosted: "",
    notes: "Không thanh toán ngoài nền tảng hoặc gian lận học thuật/công việc."
  },
  {
    placeName: "Profile Upwork hoặc job phù hợp",
    placeUrl: "https://www.upwork.com/",
    ruleStatus: "Cần kiểm tra trước",
    bestAction: "Chỉ dùng Connect miễn phí hoặc lời mời trực tiếp phù hợp dịch vụ",
    lastPosted: "",
    notes: "Khi dùng Upwork, giữ hợp đồng và điều khoản trong Upwork."
  },
  {
    placeName: "Cộng đồng trường hoặc alumni",
    placeUrl: "",
    ruleStatus: "Cần kiểm tra trước",
    bestAction: "Hỏi moderator hoặc dùng kênh hỗ trợ việc làm được phép",
    lastPosted: "",
    notes: "Định vị là chỉnh CV và góp ý, không phải làm hồ sơ hộ."
  }
];

let state = loadState();

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(defaultState));
}

function normalizeSettings(settings = {}) {
  const normalized = { ...defaultState.settings, ...settings };
  if (normalized.targetCustomer === "sinh viên Việt Nam và ứng viên junior đang ứng tuyển bằng tiếng Anh") {
    normalized.targetCustomer = defaultState.settings.targetCustomer;
  }
  return normalized;
}

function normalizeLead(lead) {
  const normalized = { ...lead };
  if (normalized.status === "Mất lead") normalized.status = "Mất khách tiềm năng";
  if (normalized.need === "Mini-audit CV cho thực tập IT support") {
    normalized.need = "Đánh giá nhanh CV cho thực tập IT support";
  }
  return normalized;
}

function normalizePlace(place) {
  const normalized = { ...place };
  if (normalized.ruleStatus === "Chỉ trong thread quảng bá") normalized.ruleStatus = "Chỉ trong luồng quảng bá";
  if (normalized.placeName === "Gig Fiverr") normalized.placeName = "Gian hàng Fiverr";
  if (normalized.bestAction === "Đọc luật group, chỉ dùng thread quảng bá nếu được phép") {
    normalized.bestAction = "Đọc luật nhóm, chỉ dùng luồng quảng bá nếu được phép";
  }
  if (normalized.bestAction === "Tạo gig $5 rõ ràng và giữ tin nhắn/thanh toán trong Fiverr") {
    normalized.bestAction = "Tạo gian hàng $5 rõ ràng và giữ tin nhắn/thanh toán trong Fiverr";
  }
  return normalized;
}

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored || typeof stored !== "object") return cloneDefaultState();
    return {
      settings: normalizeSettings(stored.settings || {}),
      leads: Array.isArray(stored.leads) ? stored.leads.map(normalizeLead) : [],
      places: Array.isArray(stored.places) ? stored.places.map(normalizePlace) : []
    };
  } catch {
    return cloneDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createId(prefix = "id") {
  return window.crypto && window.crypto.randomUUID
    ? window.crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function isAllowedPlace(place) {
  return ["Hợp lệ", "Chỉ trong luồng quảng bá", "Chỉ trong thread quảng bá", "Allowed", "Promo thread only"].includes(place.ruleStatus);
}

function parseMoney(value) {
  const parsed = Number(String(value || 0).replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatMoney(value) {
  const number = Number(value) || 0;
  return `$${number.toFixed(number % 1 === 0 ? 0 : 2)}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function getSettingsFromForm() {
  return {
    sellerName: $("#sellerName").value.trim() || defaultState.settings.sellerName,
    serviceType: $("#serviceType").value,
    targetCustomer: $("#targetCustomer").value.trim() || defaultState.settings.targetCustomer,
    starterPrice: $("#starterPrice").value.trim() || defaultState.settings.starterPrice,
    turnaround: $("#turnaround").value.trim() || defaultState.settings.turnaround,
    languageAngle: $("#languageAngle").value.trim() || defaultState.settings.languageAngle
  };
}

function fillSettingsForm() {
  $("#sellerName").value = state.settings.sellerName;
  $("#serviceType").value = state.settings.serviceType;
  $("#targetCustomer").value = state.settings.targetCustomer;
  $("#starterPrice").value = state.settings.starterPrice;
  $("#turnaround").value = state.settings.turnaround;
  $("#languageAngle").value = state.settings.languageAngle;
}

function generateOffer(settings) {
  const service = serviceLabels[settings.serviceType] || serviceLabels.cv;
  const asset = settings.serviceType === "linkedin" ? "profile LinkedIn" : settings.serviceType === "bundle" ? "CV và profile LinkedIn" : "CV";
  return [
    "TIÊU ĐỀ DỊCH VỤ",
    `${service}: đánh giá nhanh ${settings.starterPrice} trong ngày cho người mới bắt đầu`,
    "",
    "MÔ TẢ DỊCH VỤ",
    `Mình sẽ xem ${asset} của bạn và gửi góp ý thực tế, dễ áp dụng trong ${settings.turnaround}. Dịch vụ này dành cho ${settings.targetCustomer}.`,
    "",
    "BẠN NHẬN ĐƯỢC",
    "- 10 điểm cần cải thiện cụ thể",
    "- 3 bullet viết lại mẫu dựa trên kinh nghiệm thật của bạn",
    "- 1 khuyến nghị ưu tiên cho vị trí bạn muốn ứng tuyển",
    `- ${settings.languageAngle}`,
    "- Ghi chú rõ ràng qua Google Docs, PDF hoặc tin nhắn",
    "",
    "MÌNH SẼ KHÔNG LÀM",
    "- Không bịa kinh nghiệm, bằng cấp, số liệu, công ty hoặc chứng chỉ",
    "- Không làm bài học, bài kiểm tra tuyển dụng hoặc bài tập/đề bài hộ bạn",
    "- Không đảm bảo phỏng vấn hoặc lời mời làm việc",
    "",
    "GIÁ KHỞI ĐẦU",
    `${settings.starterPrice} cho gói đánh giá nhanh đầu tiên. Có thể nâng cấp: $9 cho CV kèm viết lại tiêu đề/phần giới thiệu LinkedIn.`,
    "",
    "THÔNG TIN KHÁCH CẦN GỬI",
    "- CV hiện tại hoặc nội dung LinkedIn",
    "- 1 vị trí mục tiêu hoặc tin tuyển dụng",
    "- Thành tích thật bạn muốn giữ lại"
  ].join("\n");
}

function generatePortfolio(settings) {
  return [
    "MẪU NĂNG LỰC 1 - Đánh giá CV ứng viên mới ngành IT support",
    "Loại: Mẫu demo giả lập, không phải khách thật.",
    "Vấn đề: CV quá chung chung và chưa thể hiện kỹ năng hỗ trợ thực tế.",
    "Trước: Hỗ trợ người dùng xử lý vấn đề máy tính.",
    "Sau: Xử lý các vấn đề hằng ngày về laptop, tài khoản và máy in cho bạn học, đồng thời ghi lại lỗi lặp lại trong tài liệu hướng dẫn chung.",
    "",
    "MẪU NĂNG LỰC 2 - Ấn tượng đầu tiên LinkedIn cho thực tập marketing",
    "Vấn đề: Headline chỉ ghi Sinh viên và phần About chưa có vị trí mục tiêu.",
    "Trước: Sinh viên kinh doanh đang tìm cơ hội.",
    "Sau: Sinh viên marketing tập trung vào nghiên cứu nội dung, thiết kế Canva cơ bản và hỗ trợ chiến dịch mạng xã hội.",
    "",
    "MẪU NĂNG LỰC 3 - Chỉnh CV tiếng Anh cho trợ lý hành chính",
    "Vấn đề: Kinh nghiệm tốt bị che bởi động từ yếu và định dạng chưa rõ.",
    "Trước: Làm báo cáo và hỗ trợ team.",
    "Sau: Chuẩn bị báo cáo bán hàng hằng tuần, sắp xếp hồ sơ khách hàng và điều phối ghi chú họp cho team 6 người.",
    "",
    `Ghi chú: Các mẫu này hỗ trợ lời chào bán khởi đầu ${settings.starterPrice}. Hãy ghi rõ là mẫu demo cho tới khi bạn có quyền dùng bài thật của khách.`
  ].join("\n");
}

function generatePosts(settings) {
  const service = serviceLabels[settings.serviceType] || serviceLabels.cv;
  return [
    "BÀI 1 - Group Facebook, chỉ dùng nếu luật cho phép đăng dịch vụ",
    `Chào mọi người, mình đang nhận gói đánh giá nhanh ${settings.starterPrice} cho ${service}. Phù hợp với sinh viên, người mới ra trường hoặc ứng viên ít kinh nghiệm muốn CV tiếng Anh rõ hơn. Mình sẽ gửi 10 điểm cần sửa, 3 bullet viết lại mẫu và 1 khuyến nghị ưu tiên trong ${settings.turnaround}. Không bịa kinh nghiệm, không cam kết có việc, chỉ góp ý chỉnh sửa thực tế. Bình luận hoặc nhắn mình nếu bạn muốn xem chi tiết.`,
    "",
    "BÀI 2 - LinkedIn",
    `Tuần này mình thử một dịch vụ nhỏ: đánh giá nhanh ${settings.starterPrice} cho CV/LinkedIn tiếng Anh của người mới bắt đầu. Kết quả gồm 10 điểm cần sửa, 3 bullet viết lại và 1 bước ưu tiên tiếp theo trong ${settings.turnaround}. Nếu bạn biết ai cần, có thể giới thiệu giúp mình.`,
    "",
    "BÀI 3 - Cộng đồng sinh viên hoặc alumni",
    `Lời chào bán nhanh cho bạn đang tìm việc: mình xem 1 CV với giá ${settings.starterPrice} và chỉ ra các điểm quan trọng nhất cần sửa trước khi ứng tuyển. Mình tập trung vào độ rõ ràng, tiếng Anh, cấu trúc và cách trình bày trung thực.`,
    "",
    "BÀI 4 - Góc song ngữ",
    `Nếu kinh nghiệm tiếng Việt của bạn khi viết sang tiếng Anh nghe hơi gượng, mình có thể giúp chỉnh cách diễn đạt. Đánh giá nhanh ${settings.starterPrice}: 10 điểm sửa CV/LinkedIn, 3 bullet mạnh hơn và giải thích ngắn để bạn hiểu vì sao sửa.`,
    "",
    "BÀI 5 - Kiểu marketplace",
    `Mình sẽ xem ${service.toLowerCase()} cho người mới bắt đầu và gửi một bản đánh giá nhanh thực tế trong ngày. Bạn nhận 10 ghi chú cải thiện, 3 bullet viết lại mẫu và 1 khuyến nghị ưu tiên cho vị trí mục tiêu.`
  ].join("\n");
}

function generateDms(settings) {
  const asset = settings.serviceType === "linkedin" ? "nội dung LinkedIn" : "CV";
  return [
    "TIN 1 - Trả lời khi khách quan tâm",
    `Chào [Name], cảm ơn bạn đã nhắn. Gói đánh giá nhanh ${settings.starterPrice} gồm 10 điểm cần sửa, 3 bullet viết lại mẫu và 1 khuyến nghị ưu tiên. Thời gian giao: ${settings.turnaround}. Nếu phù hợp, bạn gửi giúp mình ${asset} kèm 1 vị trí mục tiêu hoặc tin tuyển dụng nhé.`,
    "",
    "TIN 2 - Hỏi phạm vi",
    "Trước khi xác nhận, bạn đang nhắm vị trí nào và hạn chót là khi nào? Mình chỉ hỗ trợ chỉnh sửa, làm rõ và định vị hồ sơ; không bịa kinh nghiệm và không làm bài kiểm tra/bài tập hộ.",
    "",
    "TIN 3 - Giá và điều khoản",
    `Giá gói đánh giá nhanh này là ${settings.starterPrice}. Mình sẽ giao ghi chú qua [Google Docs/tin nhắn/PDF] trong ${settings.turnaround} sau khi nhận file và thanh toán. Bạn xác nhận đồng ý phạm vi này trước khi mình bắt đầu nhé.`,
    "",
    "TIN 4 - Giao hàng",
    "Chào [Name], mình gửi bản đánh giá nhanh của bạn ở đây. Mình đã gồm 10 điểm sửa ưu tiên, 3 bullet viết lại mẫu và thay đổi đầu tiên nên làm trước khi ứng tuyển.",
    "",
    "TIN 5 - Nhắn lại lịch sự",
    "Chào [Name], mình nhắn lại nhẹ để tránh tin bị trôi. Bạn còn muốn làm gói đánh giá nhanh CV/LinkedIn nhỏ này không? Không sao nếu chưa cần."
  ].join("\n");
}

function generateIntake(settings) {
  const asset = settings.serviceType === "linkedin" ? "nội dung LinkedIn" : "CV";
  return [
    "TIN NHẮN LẤY THÔNG TIN KHÁCH",
    `Cảm ơn bạn. Trước khi mình bắt đầu gói đánh giá nhanh ${settings.starterPrice}, bạn gửi giúp mình:`,
    `1. ${asset} hiện tại của bạn`,
    "2. Một vị trí mục tiêu hoặc tin tuyển dụng",
    "3. Hạn chót của bạn",
    "4. Thành tích thật bạn muốn mình giữ lại",
    "5. Bạn muốn góp ý chỉ bằng tiếng Anh hay tiếng Anh kèm giải thích ngắn bằng tiếng Việt",
    "",
    "XÁC NHẬN PHẠM VI",
    `Với ${settings.starterPrice}, mình sẽ giao 10 ghi chú cải thiện, 3 bullet viết lại mẫu và 1 khuyến nghị ưu tiên trong ${settings.turnaround}.`,
    "Mình chỉ hỗ trợ chỉnh sửa, làm rõ, cấu trúc và định vị hồ sơ. Mình không bịa kinh nghiệm, không làm bài tập/đề bài, không làm bài kiểm tra hộ và không đảm bảo phỏng vấn.",
    "",
    "DÒNG XÁC NHẬN",
    "Vui lòng trả lời 'Đồng ý' nếu phạm vi này đúng, rồi mình sẽ bắt đầu."
  ].join("\n");
}

function generateAiPrompt(settings) {
  return [
    "LỆNH NHẮC AI ĐÁNH GIÁ AN TOÀN",
    "Vai trò: Bạn là biên tập viên CV và LinkedIn cẩn thận. Hãy giúp tôi đánh giá hồ sơ ứng tuyển của người mới bắt đầu mà không bịa thông tin.",
    "",
    "Quy tắc:",
    "- Không tạo kinh nghiệm, công ty, ngày tháng, bằng cấp, chứng chỉ hoặc số liệu giả.",
    "- Không làm bài kiểm tra tuyển dụng, bài tập/đề bài, bài học hoặc việc được dùng để đánh giá năng lực cá nhân của ứng viên.",
    "- Chỉ gợi ý cách diễn đạt và cấu trúc rõ hơn.",
    "- Đánh dấu câu nào cần bằng chứng thay vì viết như sự thật chắc chắn.",
    "",
    "Ngữ cảnh:",
    `- Dịch vụ: ${serviceLabels[settings.serviceType] || serviceLabels.cv}`,
    `- Khách hàng mục tiêu: ${settings.targetCustomer}`,
    `- Góc ngôn ngữ: ${settings.languageAngle}`,
    "- Vị trí/tin tuyển dụng mục tiêu: [DÁN VỊ TRÍ MỤC TIÊU]",
    "- CV/profile đã ẩn thông tin riêng tư: [DÁN NỘI DUNG ĐÃ BỎ CHI TIẾT RIÊNG TƯ]",
    "",
    "Định dạng đầu ra:",
    "1. Ấn tượng đầu tiên trong 3 bullet",
    "2. 10 điểm cần sửa, xếp theo mức ảnh hưởng",
    "3. 3 bullet viết lại chỉ dùng thông tin đã cung cấp",
    "4. 1 khuyến nghị ưu tiên trước khi ứng tuyển",
    "5. Các câu hỏi tôi nên hỏi khách trước khi chốt bản cuối"
  ].join("\n");
}

function generateReport(settings) {
  return [
    "MẪU BÁO CÁO ĐÁNH GIÁ NHANH",
    `Dịch vụ: ${serviceLabels[settings.serviceType] || serviceLabels.cv}`,
    `Giá: ${settings.starterPrice}`,
    `Thời gian giao: ${settings.turnaround}`,
    "Khách hàng: [TÊN]",
    "Vị trí mục tiêu: [VỊ TRÍ]",
    "Ngày: [NGÀY]",
    "",
    "1. TÓM TẮT NHANH",
    "- Điểm mạnh nhất của CV/profile: [GHI CHÚ]",
    "- Vấn đề cần sửa đầu tiên: [GHI CHÚ]",
    "- Bước tiếp theo tốt nhất: [GHI CHÚ]",
    "",
    "2. 10 ĐIỂM SỬA ƯU TIÊN",
    "1. [Điểm sửa + vì sao quan trọng]",
    "2. [Điểm sửa + vì sao quan trọng]",
    "3. [Điểm sửa + vì sao quan trọng]",
    "4. [Điểm sửa + vì sao quan trọng]",
    "5. [Điểm sửa + vì sao quan trọng]",
    "6. [Điểm sửa + vì sao quan trọng]",
    "7. [Điểm sửa + vì sao quan trọng]",
    "8. [Điểm sửa + vì sao quan trọng]",
    "9. [Điểm sửa + vì sao quan trọng]",
    "10. [Điểm sửa + vì sao quan trọng]",
    "",
    "3. 3 BULLET VIẾT LẠI MẪU",
    "- Trước: [BẢN GỐC]",
    "- Sau: [BẢN RÕ HƠN, CHỈ DÙNG THÔNG TIN THẬT]",
    "",
    "- Trước: [BẢN GỐC]",
    "- Sau: [BẢN RÕ HƠN, CHỈ DÙNG THÔNG TIN THẬT]",
    "",
    "- Trước: [BẢN GỐC]",
    "- Sau: [BẢN RÕ HƠN, CHỈ DÙNG THÔNG TIN THẬT]",
    "",
    "4. GHI CHÚ CUỐI",
    "Mình giữ các gợi ý trung thực và không thêm thành tích giả. Bạn chỉ nên dùng phần viết lại nếu nó phản ánh đúng kinh nghiệm thật của bạn."
  ].join("\n");
}

function generateOpsScripts(settings) {
  return [
    "XÁC NHẬN THANH TOÁN",
    `Gói đánh giá nhanh này có giá ${settings.starterPrice}. Vui lòng dùng phương thức thanh toán được nền tảng/cộng đồng cho phép. Nếu đang ở Fiverr hoặc Upwork, mình phải giữ thanh toán trong nền tảng đó.`,
    "",
    "TỪ CHỐI - KINH NGHIỆM GIẢ",
    "Mình không thể giúp tạo kinh nghiệm giả, chứng chỉ giả, ngày tháng giả hoặc lịch sử công việc gây hiểu nhầm. Mình có thể giúp viết lại kinh nghiệm thật của bạn rõ hơn.",
    "",
    "TỪ CHỐI - BÀI KIỂM TRA HOẶC BÀI TẬP/ĐỀ BÀI",
    "Mình không thể làm bài kiểm tra tuyển dụng, bài học hoặc bài tập/đề bài được dùng để đánh giá năng lực của bạn. Mình có thể góp ý chung hoặc đánh giá phần bạn đã tự làm nếu luật cho phép.",
    "",
    "NHẮN LẠI SAU KHI GIAO",
    "Chào [Name], mình đã giao bản đánh giá nhanh. Bạn xem giúp mình 10 điểm sửa và 3 bullet viết lại có rõ không. Nếu có điểm nào khó hiểu, gửi mình số thứ tự để mình giải thích thêm nhé.",
    "",
    "XIN ĐÁNH GIÁ TRUNG THỰC",
    "Nếu phần này hữu ích và luật nền tảng/cộng đồng cho phép đánh giá, mình rất cảm ơn nếu bạn để lại một đánh giá ngắn, trung thực về điểm giúp bạn nhiều nhất. Không áp lực nhé."
  ].join("\n");
}

function generatePlaceChecklist() {
  return [
    "CHECKLIST TRƯỚC KHI ĐĂNG",
    "1. Tôi đã đọc luật của nền tảng hoặc group hôm nay.",
    "2. Nơi này cho phép đăng dịch vụ, hoặc tôi đang dùng luồng quảng bá được duyệt.",
    "3. Tôi đã chỉnh bài cho phù hợp cộng đồng này.",
    "4. Tôi dùng danh tính thật và nói đúng mức kỹ năng.",
    "5. Tôi không gửi tin nhắn hàng loạt khi chưa được phép.",
    "6. Tôi không hứa có việc, phỏng vấn, điểm số hoặc kết quả đảm bảo.",
    "7. Tôi không bán đánh giá giả, tài khoản giả, gian lận học thuật, làm bài kiểm tra hộ hoặc giấy tờ giả.",
    "8. Tôi sẽ ghi mọi khách tiềm năng vào bảng điều khiển trước khi trả lời tiếp.",
    "",
    "MẪU COMMENT AN TOÀN",
    "Trả lời hữu ích trước. Chỉ chào nhẹ nếu phù hợp: 'Mình cũng có làm đánh giá nhanh CV $5 nếu bạn muốn có thêm một người xem giúp.'"
  ].join("\n");
}

function generateDemoReply(settings) {
  return [
    "TIN NHẮN DEMO - KHI CÓ NGƯỜI BÌNH LUẬN 'QUAN TÂM'",
    `Chào [Name], cảm ơn bạn. Gói đánh giá nhanh ${settings.starterPrice} gồm:`,
    "- 10 điểm cần sửa trong CV/LinkedIn",
    "- 3 bullet mình viết lại mẫu dựa trên thông tin thật của bạn",
    "- 1 ưu tiên nên sửa trước khi ứng tuyển",
    `Mình giao trong ${settings.turnaround}.`,
    "",
    "Nếu phù hợp, bạn gửi giúp mình:",
    "1. CV hiện tại hoặc nội dung LinkedIn",
    "2. Vị trí/tin tuyển dụng bạn muốn ứng tuyển",
    "3. Hạn chót của bạn",
    "",
    "Mình chỉ hỗ trợ sửa cách trình bày, tiếng Anh, cấu trúc và định vị hồ sơ. Mình không tạo kinh nghiệm giả, không làm bài kiểm tra/bài tập tuyển dụng và không đảm bảo có phỏng vấn."
  ].join("\n");
}

function generateAutopilotQueue(settings) {
  const allowed = state.places.filter(isAllowedPlace);
  const placeLine = allowed.length
    ? `Nơi nên đăng hôm nay: ${allowed[0].placeName} (${allowed[0].ruleStatus}).`
    : "Chưa có nơi được phép đăng. Vào Nơi đăng -> Nạp nơi đăng mẫu -> đọc luật -> đánh dấu Hợp lệ.";
  return [
    "HÀNG ĐỢI TỰ ĐỘNG - HÔM NAY",
    "",
    "Trạng thái:",
    `- Khách tiềm năng hiện có: ${state.leads.length}`,
    `- Nơi đã xác minh được phép đăng: ${allowed.length}`,
    `- Giá khởi đầu: ${settings.starterPrice}`,
    "",
    "Bước 1 - Nơi đăng",
    placeLine,
    "",
    "Bước 2 - Bài đăng",
    "Sao chép bài trong ô 'Bài đăng đã soạn sẵn', sửa 1-2 câu cho tự nhiên, rồi tự đăng thủ công.",
    "",
    "Bước 3 - Nếu có người hỏi",
    "Sao chép tin nhắn trong ô 'Tin nhắn nếu có người quan tâm'. Chỉ gửi cho người đã bình luận/nhắn trước.",
    "",
    "Bước 4 - Ghi khách tiềm năng",
    "Thêm tên, nguồn, nhu cầu, trạng thái và báo giá $5 trong tab Khách tiềm năng.",
    "",
    "Bước 5 - Chốt đơn",
    "Khi họ đồng ý, vào Giao đơn sao chép mẫu lấy thông tin. Nhận tiền theo luật nền tảng, rồi giao báo cáo.",
    "",
    "Phần app KHÔNG được tự làm:",
    "- Không tự đăng bài",
    "- Không tự nhắn người lạ",
    "- Không tự liên hệ khách",
    "- Không tự nhận/chuyển tiền",
    "- Không gửi sản phẩm khi bạn chưa kiểm tra"
  ].join("\n");
}

function generateAutopilotPost(settings) {
  const service = serviceLabels[settings.serviceType] || serviceLabels.cv;
  return [
    "Bài đăng hôm nay - bạn sửa lại trước khi đăng",
    "",
    `Chào mọi người, mình đang nhận gói đánh giá nhanh ${settings.starterPrice} cho ${service}. Phù hợp với sinh viên, người mới ra trường hoặc ứng viên ít kinh nghiệm muốn CV tiếng Anh rõ hơn.`,
    `Mình sẽ gửi 10 điểm cần sửa, 3 bullet viết lại mẫu và 1 khuyến nghị ưu tiên trong ${settings.turnaround}.`,
    "Không bịa kinh nghiệm, không cam kết có việc, không làm bài kiểm tra/bài tập hộ - chỉ góp ý chỉnh sửa thực tế.",
    "",
    "Phù hợp với:",
    "- Sinh viên Việt Nam",
    "- Người mới ra trường",
    "- Ứng viên ít kinh nghiệm ứng tuyển bằng tiếng Anh",
    "",
    "Comment hoặc nhắn mình nếu bạn muốn xem chi tiết."
  ].join("\n");
}

function generateAutopilotReply(settings) {
  return [
    "Chỉ gửi tin này khi người đó đã bình luận/nhắn trước",
    "",
    `Chào [Name], cảm ơn bạn đã nhắn. Gói đánh giá nhanh ${settings.starterPrice} gồm:`,
    "- 10 điểm cần sửa cụ thể",
    "- 3 bullet viết lại mẫu dựa trên kinh nghiệm thật của bạn",
    "- 1 khuyến nghị ưu tiên cho vị trí mục tiêu",
    `Thời gian giao: ${settings.turnaround}.`,
    "",
    "Nếu phù hợp, bạn gửi giúp mình:",
    "1. CV hiện tại hoặc nội dung LinkedIn",
    "2. Một vị trí mục tiêu hoặc tin tuyển dụng",
    "3. Hạn chót của bạn",
    "",
    "Mình chỉ hỗ trợ chỉnh sửa, làm rõ, cấu trúc và định vị hồ sơ. Mình không bịa kinh nghiệm và không làm bài kiểm tra/bài tập hộ."
  ].join("\n");
}

function renderGeneratedOutputs() {
  $("#offerOutput").textContent = generateOffer(state.settings);
  $("#portfolioOutput").textContent = generatePortfolio(state.settings);
  $("#postsOutput").textContent = generatePosts(state.settings);
  $("#dmOutput").textContent = generateDms(state.settings);
  $("#demoReplyOutput").textContent = generateDemoReply(state.settings);
  renderAutopilotOutputs();
  renderDeliveryOutputs();
}

function renderAutopilotOutputs() {
  if (!$("#autopilotQueueOutput")) return;
  $("#autopilotQueueOutput").textContent = generateAutopilotQueue(state.settings);
  $("#autopilotPostOutput").textContent = generateAutopilotPost(state.settings);
  $("#autopilotReplyOutput").textContent = generateAutopilotReply(state.settings);
}

function renderDeliveryOutputs() {
  if (!$("#intakeOutput")) return;
  $("#intakeOutput").textContent = generateIntake(state.settings);
  $("#aiPromptOutput").textContent = generateAiPrompt(state.settings);
  $("#reportOutput").textContent = generateReport(state.settings);
  $("#opsScriptsOutput").textContent = generateOpsScripts(state.settings);
  $("#placeChecklistOutput").textContent = generatePlaceChecklist();
}

function renderStats() {
  const earned = state.leads.reduce((sum, lead) => sum + parseMoney(lead.paidAmount), 0);
  const quoted = state.leads.reduce((sum, lead) => sum + parseMoney(lead.quotedAmount), 0);
  const percent = Math.min(100, Math.round((earned / 5) * 100));
  $("#earnedStat").textContent = formatMoney(earned);
  $("#leadStat").textContent = String(state.leads.length);
  $("#placeStat").textContent = String(state.places.filter(isAllowedPlace).length);
  $("#incomeProgress").style.width = `${percent}%`;
  $("#incomeSummary").textContent = `${formatMoney(earned)} đã thu trong mục tiêu $5. Tổng cơ hội đã báo giá: ${formatMoney(quoted)}.`;
}

function renderLeads() {
  const list = $("#leadList");
  if (!state.leads.length) {
    list.innerHTML = `<p class="muted">Chưa có khách tiềm năng nào. Hãy ghi lại mọi người quan tâm, dù rất nhỏ, để cơ hội kiếm $5 đầu tiên không bị trôi mất.</p>`;
    renderStats();
    renderAutopilotOutputs();
    return;
  }
  list.innerHTML = state.leads.map((lead) => {
    const quoted = parseMoney(lead.quotedAmount);
    const paid = parseMoney(lead.paidAmount);
    const statusClass = paid > 0 ? "" : " warning";
    return `
      <article class="lead-card">
        <div>
          <h3>${escapeHtml(lead.leadName)}</h3>
          <p>${escapeHtml(lead.need || "Chưa ghi nhu cầu")} từ ${escapeHtml(lead.source || "Không rõ nguồn")}</p>
          <div class="lead-meta">
            <span class="badge${statusClass}">${escapeHtml(lead.status || "Mới")}</span>
            <span class="badge">Đã báo giá ${formatMoney(quoted)}</span>
            <span class="badge">Đã trả ${formatMoney(paid)}</span>
          </div>
          <p><strong>Tiếp theo:</strong> ${escapeHtml(lead.nextAction || "Thêm bước tiếp theo")}</p>
          ${lead.notes ? `<p><strong>Ghi chú:</strong> ${escapeHtml(lead.notes)}</p>` : ""}
        </div>
        <button class="delete-lead" type="button" data-delete-lead="${escapeHtml(lead.id)}" aria-label="Xóa ${escapeHtml(lead.leadName)}">X</button>
      </article>
    `;
  }).join("");
  $$("[data-delete-lead]").forEach((button) => {
    button.addEventListener("click", () => {
      state.leads = state.leads.filter((lead) => lead.id !== button.dataset.deleteLead);
      saveState();
      renderLeads();
      showToast("Đã xóa khách tiềm năng");
    });
  });
  renderStats();
  renderAutopilotOutputs();
}

function renderPlaces() {
  const list = $("#placeList");
  if (!state.places.length) {
    list.innerHTML = `<p class="muted">Chưa lưu nơi đăng nào. Hãy nạp nơi đăng mẫu, rồi chỉ đánh dấu hợp lệ cho nguồn đã kiểm tra.</p>`;
    renderStats();
    renderAutopilotOutputs();
    return;
  }
  list.innerHTML = state.places.map((place) => {
    const badgeClass = isAllowedPlace(place) ? "" : " warning";
    const url = place.placeUrl ? `<p><strong>Link:</strong> <a href="${escapeHtml(place.placeUrl)}" target="_blank" rel="noreferrer">${escapeHtml(place.placeUrl)}</a></p>` : "";
    return `
      <article class="lead-card">
        <div>
          <h3>${escapeHtml(place.placeName)}</h3>
          ${url}
          <div class="lead-meta">
            <span class="badge${badgeClass}">${escapeHtml(place.ruleStatus || "Cần kiểm tra trước")}</span>
            <span class="badge">${escapeHtml(place.bestAction || "Chọn hành động tốt nhất")}</span>
            <span class="badge">Lần cuối: ${escapeHtml(place.lastPosted || "Chưa từng đăng")}</span>
          </div>
          ${place.notes ? `<p><strong>Ghi chú:</strong> ${escapeHtml(place.notes)}</p>` : ""}
        </div>
        <button class="delete-lead" type="button" data-delete-place="${escapeHtml(place.id)}" aria-label="Xóa ${escapeHtml(place.placeName)}">X</button>
      </article>
    `;
  }).join("");
  $$("[data-delete-place]").forEach((button) => {
    button.addEventListener("click", () => {
      state.places = state.places.filter((place) => place.id !== button.dataset.deletePlace);
      saveState();
      renderPlaces();
      showToast("Đã xóa nơi đăng");
    });
  });
  renderStats();
  renderAutopilotOutputs();
}

function renderDailyChecklist() {
  const key = CHECK_KEY_PREFIX + todayKey();
  const saved = JSON.parse(localStorage.getItem(key) || "{}");
  $("#todayHeading").textContent = `Danh sách việc hôm nay - ${todayKey()}`;
  $("#dailyChecklist").innerHTML = dailyTasks.map((task, index) => `
    <label class="check-item">
      <input type="checkbox" data-daily-check="${index}" ${saved[index] ? "checked" : ""}>
      <span>
        <strong>${escapeHtml(task.title)}</strong>
        <span>${escapeHtml(task.detail)}</span>
      </span>
    </label>
  `).join("");
  $$("[data-daily-check]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const latest = JSON.parse(localStorage.getItem(key) || "{}");
      latest[checkbox.dataset.dailyCheck] = checkbox.checked;
      localStorage.setItem(key, JSON.stringify(latest));
      showToast(checkbox.checked ? "Đã tick việc" : "Đã bỏ tick việc");
    });
  });
}

function renderSevenDayPlan() {
  $("#sevenDayPlan").innerHTML = sevenDayPlan.map((item) => `
    <article class="timeline-item">
      <strong>${escapeHtml(item.day)}: ${escapeHtml(item.title)}</strong>
      <p>${escapeHtml(item.detail)}</p>
    </article>
  `).join("");
}

function seedStarterPlaces() {
  const existing = new Set(state.places.map((place) => place.placeName));
  const additions = starterPlaces
    .filter((place) => !existing.has(place.placeName))
    .map((place, index) => ({ ...place, id: `starter-${Date.now()}-${index}`, createdAt: new Date().toISOString() }));
  state.places = [...additions, ...state.places];
  saveState();
  renderPlaces();
  return additions.length;
}

function addDemoData() {
  seedStarterPlaces();
  if (!state.leads.some((lead) => lead.id === "demo-lead-minh")) {
    state.leads.unshift({
      id: "demo-lead-minh",
      createdAt: new Date().toISOString(),
      leadName: "Demo Minh",
      source: "Group Facebook demo",
      need: "Đánh giá nhanh CV cho thực tập IT support",
      status: "Đã gửi bản nháp",
      quotedAmount: 5,
      paidAmount: 0,
      nextAction: "Gửi tin nhắn lấy thông tin từ tab Giao đơn",
      notes: "Chỉ là demo. Hãy thay bằng khách tiềm năng thật khi có người phản hồi."
    });
  }
  saveState();
  renderLeads();
  renderPlaces();
}

function clearDemoData() {
  state.leads = state.leads.filter((lead) => lead.id !== "demo-lead-minh");
  state.places = state.places.filter((place) => !String(place.id).startsWith("starter-"));
  saveState();
  renderLeads();
  renderPlaces();
}

function setupTabs() {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  function scrollToPageTop() {
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
    [80, 220, 520, 900].forEach((delay) => {
      setTimeout(() => window.scrollTo(0, 0), delay);
    });
  }

  function activateTab(tab) {
    const targetTab = document.getElementById(tab) ? tab : "autopilot";
    $$(".tab-button").forEach((button) => {
      const active = button.dataset.tab === targetTab;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", active ? "true" : "false");
    });
    $$(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === targetTab));
  }

  $$(".tab-button").forEach((button) => {
    button.addEventListener("click", () => {
      activateTab(button.dataset.tab);
      history.replaceState(null, "", `#${button.dataset.tab}`);
    });
  });

  $$("[data-open-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activateTab(button.dataset.openTab);
      history.replaceState(null, "", `#${button.dataset.openTab}`);
      scrollToPageTop();
    });
  });

  window.addEventListener("hashchange", () => {
    activateTab(window.location.hash.replace("#", ""));
    scrollToPageTop();
  });
  const initialHash = window.location.hash.replace("#", "");
  activateTab(initialHash);
  if (initialHash) {
    scrollToPageTop();
    window.addEventListener("load", scrollToPageTop, { once: true });
  }
}

async function copyTextFromElement(id) {
  const text = document.getElementById(id).textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  showToast("Đã sao chép");
}

function setupCopyButtons() {
  $$("[data-copy]").forEach((button) => {
    button.addEventListener("click", () => copyTextFromElement(button.dataset.copy));
  });
}

function setupForms() {
  $("#settingsForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.settings = getSettingsFromForm();
    saveState();
    renderGeneratedOutputs();
    showToast("Đã tạo lại bản nháp");
  });

  $("#leadForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    state.leads.unshift({
      id: createId("lead"),
      createdAt: new Date().toISOString(),
      leadName: $("#leadName").value.trim(),
      source: $("#leadSource").value.trim(),
      need: $("#leadNeed").value.trim(),
      status: $("#leadStatus").value,
      quotedAmount: Number($("#quotedAmount").value || 0),
      paidAmount: Number($("#paidAmount").value || 0),
      nextAction: $("#nextAction").value.trim(),
      notes: $("#leadNotes").value.trim()
    });
    saveState();
    form.reset();
    $("#quotedAmount").value = "5";
    $("#paidAmount").value = "0";
    renderLeads();
    showToast("Đã lưu khách tiềm năng");
  });

  $("#placeForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    state.places.unshift({
      id: createId("place"),
      createdAt: new Date().toISOString(),
      placeName: $("#placeName").value.trim(),
      placeUrl: $("#placeUrl").value.trim(),
      ruleStatus: $("#placeRuleStatus").value,
      bestAction: $("#placeBestAction").value.trim(),
      lastPosted: $("#placeLastPosted").value,
      notes: $("#placeNotes").value.trim()
    });
    saveState();
    form.reset();
    renderPlaces();
    showToast("Đã lưu nơi đăng");
  });
}

function setupDataButtons() {
  $("#exportButton").addEventListener("click", () => {
    $("#dataPort").value = JSON.stringify(state, null, 2);
    $("#dataPort").select();
    showToast("Đã xuất JSON bên dưới");
  });

  $("#exportCsvButton").addEventListener("click", () => {
    const keys = ["createdAt", "leadName", "source", "need", "status", "quotedAmount", "paidAmount", "nextAction", "notes"];
    const header = ["ngayTao", "tenKhachTiemNang", "nguon", "nhuCau", "trangThai", "daBaoGia", "daTra", "buocTiepTheo", "ghiChu"];
    const rows = state.leads.map((lead) => keys.map((key) => `"${String(lead[key] ?? "").replace(/"/g, '""')}"`).join(","));
    $("#dataPort").value = [header.join(","), ...rows].join("\n");
    $("#dataPort").select();
    showToast("Đã xuất CSV bên dưới");
  });

  $("#importButton").addEventListener("click", () => {
    try {
      const imported = JSON.parse($("#dataPort").value.trim());
      if (!imported || !Array.isArray(imported.leads)) throw new Error("Sai định dạng");
      state = {
        settings: { ...defaultState.settings, ...(imported.settings || {}) },
        leads: imported.leads,
        places: Array.isArray(imported.places) ? imported.places : []
      };
      saveState();
      fillSettingsForm();
      renderGeneratedOutputs();
      renderLeads();
      renderPlaces();
      showToast("Đã nhập dữ liệu");
    } catch {
      showToast("Nhập thất bại. Hãy kiểm tra JSON.");
    }
  });

  $("#clearLeadsButton").addEventListener("click", () => {
    if (!window.confirm("Xóa toàn bộ khách tiềm năng và thu nhập trong trình duyệt này?")) return;
    state.leads = [];
    saveState();
    renderLeads();
    showToast("Đã xóa bảng theo dõi");
  });

  $("#resetTodayButton").addEventListener("click", () => {
    localStorage.removeItem(CHECK_KEY_PREFIX + todayKey());
    renderDailyChecklist();
    showToast("Đã reset hôm nay");
  });

  $("#seedPlacesButton").addEventListener("click", () => {
    const count = seedStarterPlaces();
    showToast(count ? "Đã nạp nơi đăng mẫu" : "Nơi đăng mẫu đã có rồi");
  });

  $("#loadDemoButton").addEventListener("click", () => {
    addDemoData();
    showToast("Đã nạp dữ liệu demo");
  });

  $("#clearDemoButton").addEventListener("click", () => {
    clearDemoData();
    showToast("Đã xóa dữ liệu demo");
  });

  $("#buildAutopilotButton").addEventListener("click", () => {
    const count = seedStarterPlaces();
    renderAutopilotOutputs();
    showToast(count ? "Hàng đợi đã sẵn sàng" : "Đã làm mới hàng đợi");
  });
}

function boot() {
  fillSettingsForm();
  renderGeneratedOutputs();
  renderLeads();
  renderPlaces();
  renderDailyChecklist();
  renderSevenDayPlan();
  setupTabs();
  setupCopyButtons();
  setupForms();
  setupDataButtons();
}

document.addEventListener("DOMContentLoaded", boot);
