// หน้าเลือกบริการ: เลือกได้ 1 รายการ แล้วส่งต่อไป schedule.html ผ่าน draft

const serviceForm = document.querySelector('#service-form');
const serviceList = document.querySelector('#service-list');
const selectedText = document.querySelector('#selected-service');
const nextButton = document.querySelector('#next-button');

function showSelection(service) {
  selectedText.textContent = service ? service.name : 'ยังไม่ได้เลือกบริการ';
  nextButton.disabled = !service;
}

function createServiceOption(service, isSelected) {
  const card = createElement('label', 'service-card');
  const input = createElement('input', 'service-input');
  input.type = 'radio';
  input.name = 'service';
  input.value = service.id;
  input.checked = isSelected;
  card.append(input, createServiceContent(service));
  return card;
}

const savedService = findService(getDraft().serviceId);

SERVICES.forEach((service) => {
  serviceList.append(createServiceOption(service, service === savedService));
});
showSelection(savedService);
reloadWhenRestored();

serviceList.addEventListener('change', (event) => {
  const service = findService(event.target.value);
  saveDraft({ serviceId: service.id });
  showSelection(service);
});

serviceForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (findService(getDraft().serviceId)) {
    window.location.href = 'schedule.html';
  }
});
