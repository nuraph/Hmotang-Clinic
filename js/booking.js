// โค้ดที่ใช้ร่วมกันหลายหน้า (โหลดหลัง data.js)

const DRAFT_KEY = 'hmotang.draft';
const BOOKINGS_KEY = 'hmotang.bookings';

/* ---------- ข้อมูลการจองที่ยังไม่ยืนยัน ---------- */

function getDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
  } catch {
    return {};
  }
}

// รวมกับค่าเดิม เพื่อให้วันเวลาที่เลือกไว้ไม่หายเมื่อย้อนมาเปลี่ยนบริการ
function saveDraft(changes) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...getDraft(), ...changes }));
}

function clearDraft() {
  sessionStorage.removeItem(DRAFT_KEY);
}

/* ---------- การจองที่ยืนยันแล้ว ---------- */

function getBookings() {
  try {
    const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY));
    return Array.isArray(bookings) ? bookings : [];
  } catch {
    return [];
  }
}

function addBooking(booking) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...getBookings(), booking]));
}

/* ---------- วันที่และช่วงเวลา ---------- */

// ใช้เวลาเครื่อง ไม่ใช้ toISOString() เพราะเป็น UTC และวันที่จะคลาดเคลื่อนในไทย
function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDateKey(dateKey, time = '00:00') {
  const [year, month, day] = dateKey.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

function getBookableDates() {
  const today = new Date();
  return Array.from({ length: CLINIC.bookingDaysAhead }, (_, index) =>
    toDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + index))
  );
}

function addOneHour(time) {
  const [hours, minutes] = time.split(':');
  return `${String(Number(hours) + 1).padStart(2, '0')}:${minutes}`;
}

// ช่วงละ 1 ชั่วโมง ตั้งแต่เปิดจนถึงปิด
function getTimeSlots() {
  const slots = [];
  for (let time = CLINIC.openTime; addOneHour(time) <= CLINIC.closeTime; time = addOneHour(time)) {
    slots.push(time);
  }
  return slots;
}

// คืนค่า 'available' (ว่าง), 'full' (เต็ม) หรือ 'closed' (ปิด)
function getSlotStatus(date, time) {
  if (!getBookableDates().includes(date) || !getTimeSlots().includes(time)) return 'closed';

  const start = parseDateKey(date, time);
  const day = start.getDay();
  if (CLINIC.closedDays.includes(day) || start <= new Date()) return 'closed';

  const isBooked = getBookings().some((booking) => booking.date === date && booking.time === time);
  const isSampleFull = (SAMPLE_FULL_SLOTS[day] || []).includes(time);
  return isBooked || isSampleFull ? 'full' : 'available';
}

/* ---------- ข้อมูลบริการและเบอร์โทร ---------- */

function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, '');
}

function isValidPhone(phone) {
  return /^0\d{8,9}$/.test(normalizePhone(phone));
}

function findService(serviceId) {
  return SERVICES.find((service) => service.id === serviceId);
}

/* ---------- จัดรูปแบบข้อความ ---------- */

function formatPrice(price) {
  const sampleNote = CLINIC.pricesAreSamples ? ' (ราคาตัวอย่าง)' : '';
  return `เริ่มต้น ${price.toLocaleString('th-TH')} บาท${sampleNote}`;
}

function formatDate(dateKey) {
  return parseDateKey(dateKey).toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatTimeRange(time) {
  return `${time}–${addOneHour(time)} น.`;
}

function formatClosedDays() {
  const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  if (CLINIC.closedDays.length === 0) return 'เปิดทุกวัน';
  return `หยุดวัน${CLINIC.closedDays.map((day) => dayNames[day]).join(' และวัน')}`;
}

/* ---------- ส่วนประกอบหน้าเว็บ ---------- */

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// เนื้อหาการ์ดบริการ ใช้ทั้งหน้าแรกและหน้าเลือกบริการ
function createServiceContent(service) {
  const content = createElement('span', 'service-content');
  content.append(
    createElement('span', 'service-name', service.name),
    createElement('span', 'service-description', service.description),
    createElement('span', 'service-price', formatPrice(service.price))
  );
  return content;
}

// เติม <dl> ด้วยรายการ [หัวข้อ, ค่า]
function fillSummary(list, rows) {
  list.replaceChildren(
    ...rows.map(([label, value]) => {
      const row = createElement('div');
      row.append(createElement('dt', '', label), createElement('dd', '', value));
      return row;
    })
  );
}

// กดย้อนกลับแล้วเบราว์เซอร์อาจแสดงหน้าเดิมที่ค้างไว้ ซึ่งสถานะคิวหรือ draft อาจเปลี่ยนไปแล้ว
function reloadWhenRestored() {
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
  });
}

// เติมข้อมูลคลินิกลงใน element ที่มี data-clinic
function fillClinicInfo() {
  const values = {
    phone: CLINIC.phone,
    address: CLINIC.address,
    hours: `${CLINIC.openTime}–${CLINIC.closeTime} น.`,
    closed: formatClosedDays()
  };

  document.querySelectorAll('[data-clinic]').forEach((element) => {
    element.textContent = values[element.dataset.clinic];
  });

  // ทำเป็นลิงก์โทรออกเฉพาะเมื่อใส่เบอร์จริงแล้ว
  if (isValidPhone(CLINIC.phone)) {
    document.querySelectorAll('a[data-clinic="phone"]').forEach((link) => {
      link.href = `tel:${normalizePhone(CLINIC.phone)}`;
    });
  }
}

function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');

  function setOpen(isOpen) {
    toggle.setAttribute('aria-expanded', String(isOpen));
    menu.classList.toggle('is-open', isOpen);
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // ลิงก์ไปยังส่วนในหน้าเดิมไม่ได้โหลดหน้าใหม่ จึงต้องปิดเมนูเอง
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

initNav();
fillClinicInfo();
