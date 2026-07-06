export interface CarModel {
  id: string;
  name: string;
  price: string;
  engine: string;
  power: string;
  acceleration: string;
  topSpeed: string;
  image: string;
  category: 'Sedan' | 'SUV' | 'Performance' | 'Electric';
}

export const bmwModels: CarModel[] = [
  {
    id: 'm4-competition',
    name: 'BMW M4 Competition',
    price: '₹ 1.53 Crore',
    engine: '3.0L M TwinPower Turbo inline 6-cylinder',
    power: '510 hp',
    acceleration: '3.5s (0-100 km/h)',
    topSpeed: '290 km/h',
    image: '/images/m4.png',
    category: 'Performance',
  },
  {
    id: '7-series',
    name: 'BMW 7 Series',
    price: '₹ 1.81 Crore',
    engine: '3.0L TwinPower Turbo inline 6-cylinder',
    power: '381 hp',
    acceleration: '5.4s (0-100 km/h)',
    topSpeed: '250 km/h',
    image: '/images/7series.png',
    category: 'Sedan',
  },
  {
    id: 'i7',
    name: 'BMW i7',
    price: '₹ 2.03 Crore',
    engine: 'Dual Electric Motors',
    power: '544 hp',
    acceleration: '4.7s (0-100 km/h)',
    topSpeed: '240 km/h',
    image: '/images/i7.png',
    category: 'Electric',
  },
  {
    id: 'xm',
    name: 'BMW XM',
    price: '₹ 2.60 Crore',
    engine: 'M Hybrid V8',
    power: '653 hp',
    acceleration: '4.3s (0-100 km/h)',
    topSpeed: '270 km/h',
    image: '/images/xm.png',
    category: 'Performance',
  },
  {
    id: 'x7',
    name: 'BMW X7',
    price: '₹ 1.30 Crore',
    engine: '3.0L TwinPower Turbo inline 6-cylinder',
    power: '381 hp',
    acceleration: '5.8s (0-100 km/h)',
    topSpeed: '250 km/h',
    image: '/images/x7.png',
    category: 'SUV',
  }
];
