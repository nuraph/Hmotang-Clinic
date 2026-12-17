// หน้าเลือกวันเวลา: เลือกวัน แล้วเลือกช่วงเวลาที่ว่าง ส่งต่อไป confirm.html ผ่าน draft

const STATUS_TEXT = { available: 'ว่าง', full: 'เต็ม', closed: 'ปิด', selected: 'กำลังเลือก' };

const dateList = document.querySelector('#date-list');
const slotTitle = document.querySelector('#slot-title');
const slotList = document.querySelector('#slot-list');
const notice = document.querySelector('#schedule-notice');
const selectedText = document.querySelector('#selected-time');
const nextButton = document.querySelector('#next-button');

let selectedDate = null;
let selectedTime = null;

function countAvailable(date) {
  return getTimeSlots().filter((time) => getSlotStatus(date, time) === 'available').length;
}

function getDayText(date) {
  const available = countAvailable(date);
  if (available > 0) return `ว่าง ${available} ช่วง`;
  const hasFullSlot = getTimeSlots().some((time) => getSlotStatus(date, time) === 'full');
  return hasFullSlot ? STATUS_TEXT.full : STATUS_TEXT.closed;
}

function createDateButton(date) {
  const day = parseDateKey(date);
  const button = createElement('button', 'date-button');
  button.type = 'button';
  button.dataset.date = date;
  button.disabled = countAvailable(date) === 0;
  button.append(
    createElement('span', '', day.toLocaleDateString('th-TH', { weekday: 'short' })),
    createElement('span', 'date-number', day.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })),
    createElement('span', '', getDayText(date))
  );
  if (button.lastChild.textContent === STATUS_TEXT.full) button.dataset.status = 'full';
  return button;
}

function createSlotButton(time) {
  const button = createElement('button', 'slot');
  button.type = 'button';
  button.dataset.time = time;
  button.append(createElement('span', 'slot-time', `${time} น.`), createElement('span', 'slot-status'));
  return button;
}

function updateDates() {
  dateList.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.date === selectedDate));
  });
}

function updateSlots() {
  slotList.querySelectorAll('button').forEach((button) => {
    const isSelected = button.dataset.time === selectedTime;
    const status = getSlotStatus(selectedDate, button.dataset.time);
    button.dataset.status = isSelected ? 'selected' : status;
    button.disabled = status !== 'available';
    button.setAttribute('aria-pressed', String(isSelected));
    button.querySelector('.slot-status').textContent = STATUS_TEXT[button.dataset.status];
  });

  selectedText.textContent = selectedTime
    ? `${formatDate(selectedDate)} เวลา ${formatTimeRange(selectedTime)}`
    : 'ยังไม่ได้เลือกเวลา';
  nextButton.disabled = !selectedTime;
}

function selectDate(date) {
  selectedDate = date;
  slotTitle.replaceChildren('ช่วงเวลา ', createElement('span', 'keep-together', formatDate(date)));
  updateDates();
  updateSlots();
}

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = !message;
}

// ถ้าช่วงเวลาที่เลือกไว้ไม่ว่างแล้ว ให้ล้างออกและแจ้งผู้ใช้
function dropUnavailableTime() {
  if (!selectedTime || getSlotStatus(selectedDate, selectedTime) === 'available') return false;
  showNotice(`${formatDate(selectedDate)} เวลา ${formatTimeRange(selectedTime)} ไม่ว่างแล้ว กรุณาเลือกเวลาใหม่`);
  selectedTime = null;
  saveDraft({ time: null });
  return true;
}

function initSchedule(service) {
  const draft = getDraft();
  const dates = getBookableDates();

  fillSummary(document.querySelector('#summary-list'), [
    ['บริการ', service.name],
    ['ราคา', formatPrice(service.price)]
  ]);
  dateList.append(...dates.map(createDateButton));
  slotList.append(...getTimeSlots().map(createSlotButton));

  if (draft.date && draft.time) {
    selectedDate = draft.date;
    selectedTime = draft.time;
    dropUnavailableTime();
  }

  const openDates = dates.filter((date) => countAvailable(date) > 0);
  if (openDates.length === 0) {
    slotTitle.textContent = 'ไม่มีคิวว่างในช่วงนี้';
    slotList.replaceChildren();
    return;
  }
  selectDate(openDates.includes(draft.date) ? draft.date : openDates[0]);
}

dateList.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.dataset.date === selectedDate) return;
  showNotice('');
  selectedTime = null;
  saveDraft({ date: button.dataset.date, time: null });
  selectDate(button.dataset.date);
});

slotList.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  showNotice('');
  selectedTime = button.dataset.time;
  if (!dropUnavailableTime()) saveDraft({ date: selectedDate, time: selectedTime });
  updateSlots();
});

nextButton.addEventListener('click', () => {
  if (dropUnavailableTime()) {
    updateSlots();
    return;
  }
  window.location.href = 'confirm.html';
});

reloadWhenRestored();

const chosenService = findService(getDraft().serviceId);
if (chosenService) {
  initSchedule(chosenService);
} else {
  window.location.replace('services.html');
}
