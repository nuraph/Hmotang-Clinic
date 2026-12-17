// ข้อมูลตัวอย่างทั้งหมดของคลินิก แก้เป็นข้อมูลจริงที่ไฟล์นี้ที่เดียว

const CLINIC = {
  phone: '0X-XXX-XXXX',
  address: '[ใส่ที่อยู่คลินิก]',
  openTime: '09:00',
  closeTime: '18:00',
  closedDays: [3], // 0 = อาทิตย์ ... 6 = เสาร์
  pricesAreSamples: true // เปลี่ยนเป็น false เมื่อใส่ราคาจริงแล้ว
};

const SERVICES = [
  {
    id: 'checkup',
    name: 'ตรวจสุขภาพทั่วไป',
    description: 'ตรวจร่างกายเบื้องต้น ชั่งน้ำหนัก และพูดคุยเรื่องอาการหรือการดูแลที่บ้าน',
    price: 300,
    featured: true
  },
  {
    id: 'vaccine',
    name: 'ฉีดวัคซีน',
    description: 'วัคซีนสำหรับสุนัขและแมว หากมีสมุดวัคซีนเดิม กรุณานำมาด้วย',
    price: 400,
    featured: true
  },
  {
    id: 'grooming',
    name: 'อาบน้ำตัดขน',
    description: 'อาบน้ำ เป่าขน ตัดแต่งขน และตัดเล็บ',
    price: 500,
    featured: true
  },
  {
    id: 'dental',
    name: 'ขูดหินปูน',
    description: 'ทำความสะอาดฟันและขูดหินปูน คลินิกจะแจ้งวิธีเตรียมตัวก่อนวันนัด',
    price: 1500,
    featured: false
  },
  {
    id: 'neuter-consult',
    name: 'ปรึกษาทำหมัน',
    description: 'ประเมินความพร้อมของสัตว์เลี้ยง และสอบถามขั้นตอนก่อนตัดสินใจทำหมัน',
    price: 200,
    featured: false
  }
];
