// หน้ายืนยัน: กรอกข้อมูลติดต่อ ตรวจคิวซ้ำ บันทึก แล้วแสดงรหัสคิวในหน้าเดิม

const bookingView = document.querySelector('#booking-view');
const successView = document.querySelector('#success-view');
const bookingForm = document.querySelector('#booking-form');
const formError = document.querySelector('#form-error');

const VALIDATORS = {
  ownerName: (value) => (value ? '' : 'กรุณากรอกชื่อของคุณ'),
  phone: (value) => {
    if (!value) return 'กรุณากรอกเบอร์โทร';
    return isValidPhone(value) ? '' : 'เบอร์โทรต้องเป็นตัวเลข 9–10 หลัก และขึ้นต้นด้วย 0';
  },
  petName: (value) => (value ? '' : 'กรุณากรอกชื่อสัตว์เลี้ยง'),
  petType: (value) => (value ? '' : 'กรุณาเลือกชนิดสัตว์')
};

function getFormValues() {
  return Object.fromEntries(
    [...new FormData(bookingForm)].map(([name, value]) => [name, value.trim()])
  );
}

function showFieldError(name, message) {
  bookingForm.elements[name].setAttribute('aria-invalid', String(Boolean(message)));
  document.querySelector(`#${name}-error`).textContent = message;
}

// คืนค่า true เมื่อผ่านทุกช่อง ถ้าไม่ผ่านจะ focus ช่องแรกที่ผิด
function validateForm(values) {
  const invalidNames = Object.keys(VALIDATORS).filter((name) => {
    const message = VALIDATORS[name](values[name]);
    showFieldError(name, message);
    return message;
  });
  if (invalidNames.length > 0) bookingForm.elements[invalidNames[0]].focus();
  return invalidNames.length === 0;
}

// หนึ่งช่วงเวลารับได้ 1 คิว รหัสจากวันและเวลาจึงไม่ซ้ำกัน เช่น HM-261220-1000
function createBookingId(date, time) {
  return `HM-${date.slice(2).replaceAll('-', '')}-${time.replace(':', '')}`;
}

function getBookingRows({ serviceId, date, time }) {
  const service = findService(serviceId);
  return [
    ['บริการ', service ? service.name : '-'],
    ['ราคา', service ? formatPrice(service.price) : '-'],
    ['วันที่', formatDate(date)],
    ['เวลา', formatTimeRange(time)]
  ];
}

function showSuccess(booking) {
  const rows = [
    ...getBookingRows(booking),
    ['ชื่อ', booking.ownerName],
    ['เบอร์โทร', booking.phone],
    ['สัตว์เลี้ยง', `${booking.petName} (${booking.petType})`]
  ];
  if (booking.note) rows.push(['หมายเหตุ', booking.note]);

  document.title = 'จองคิวเรียบร้อยแล้ว | Hmotang Clinic';
  document.querySelector('#booking-id').textContent = booking.id;
  fillSummary(document.querySelector('#success-list'), rows);

  const lastStep = document.querySelector('.steps [aria-current="step"]');
  lastStep.removeAttribute('aria-current');
  lastStep.classList.add('is-done');

  bookingView.hidden = true;
  successView.hidden = false;
}

function showForm(draft) {
  const petType = bookingForm.elements.petType;
  PET_TYPES.forEach((type) => petType.append(new Option(type, type)));

  Object.entries(draft.contact || {}).forEach(([name, value]) => {
    if (bookingForm.elements[name]) bookingForm.elements[name].value = value;
  });

  fillSummary(document.querySelector('#summary-list'), getBookingRows(draft));
  bookingView.hidden = false;
}

// เก็บข้อมูลที่กรอกไว้ เผื่อย้อนไปเปลี่ยนบริการหรือเวลา
bookingForm.addEventListener('input', (event) => {
  saveDraft({ contact: getFormValues() });
  if (VALIDATORS[event.target.name]) showFieldError(event.target.name, '');
});

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  formError.textContent = '';

  const values = getFormValues();
  if (!validateForm(values)) return;

  // อีกแท็บอาจจองเวลานี้ไปแล้ว หน้าเลือกวันเวลาจะเป็นผู้แจ้งและให้เลือกใหม่
  const { serviceId, date, time } = getDraft();
  if (!findService(serviceId) || !date || !time || getSlotStatus(date, time) !== 'available') {
    window.location.replace('schedule.html');
    return;
  }

  const booking = {
    id: createBookingId(date, time),
    serviceId,
    date,
    time,
    ...values,
    phone: normalizePhone(values.phone),
    createdAt: new Date().toISOString()
  };

  try {
    addBooking(booking);
  } catch {
    formError.textContent = 'บันทึกการจองไม่สำเร็จ กรุณาตรวจว่าเบราว์เซอร์อนุญาตให้เก็บข้อมูล แล้วลองอีกครั้ง';
    return;
  }

  clearDraft();
  // ใส่รหัสคิวใน URL เพื่อให้รีเฟรชแล้วยังเห็นผลการจอง
  window.location.replace(`#${booking.id}`);
  showSuccess(booking);
  window.scrollTo(0, 0);
  document.querySelector('#success-title').focus({ preventScroll: true });
});

function initConfirm() {
  const savedBooking = getBookings().find((booking) => `#${booking.id}` === window.location.hash);
  if (savedBooking) {
    showSuccess(savedBooking);
    return;
  }

  const draft = getDraft();
  if (!findService(draft.serviceId)) {
    window.location.replace('services.html');
  } else if (!draft.date || !draft.time || getSlotStatus(draft.date, draft.time) !== 'available') {
    window.location.replace('schedule.html');
  } else {
    showForm(draft);
  }
}

initConfirm();
reloadWhenRestored();
