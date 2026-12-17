// โค้ดที่ใช้ร่วมกันหลายหน้า (โหลดหลัง data.js)

const DRAFT_KEY = 'hmotang.draft';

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

function findService(serviceId) {
  return SERVICES.find((service) => service.id === serviceId);
}

/* ---------- จัดรูปแบบข้อความ ---------- */

function formatPrice(price) {
  const sampleNote = CLINIC.pricesAreSamples ? ' (ราคาตัวอย่าง)' : '';
  return `เริ่มต้น ${price.toLocaleString('th-TH')} บาท${sampleNote}`;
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
  const digits = CLINIC.phone.replace(/[\s-]/g, '');
  if (/^0\d{8,9}$/.test(digits)) {
    document.querySelectorAll('a[data-clinic="phone"]').forEach((link) => {
      link.href = `tel:${digits}`;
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
