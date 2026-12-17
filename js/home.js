// หน้าแรก: แสดงบริการเด่น กดแล้วไปหน้าเลือกบริการโดยเลือกรายการนั้นไว้ให้

const featuredList = document.querySelector('#featured-services');

SERVICES.filter((service) => service.featured).forEach((service) => {
  const item = createElement('li');
  const link = createElement('a', 'service-card');
  link.href = 'services.html';
  link.append(createServiceContent(service));
  link.addEventListener('click', () => saveDraft({ serviceId: service.id }));
  item.append(link);
  featuredList.append(item);
});
