export interface AircraftModel {
  id: string;
  name: string;
  code: string;
  manufacturer: 'Boeing' | 'Airbus';
  image: string;
  capacity: string;
  range: string;
  cruiseSpeed: string;
  cruiseSpeedKmH: number;
  type: '중장거리 대형기' | '소형/단거리기' | '초대형 대형기';
}

export const AIRCRAFT_MODELS: AircraftModel[] = [
  {
    id: 'b787',
    name: 'Boeing 787-9 Dreamliner',
    code: 'B789',
    manufacturer: 'Boeing',
    image: '/b787.png',
    capacity: '290 - 330석',
    range: '14,140 km',
    cruiseSpeed: '903 km/h (Mach 0.85)',
    cruiseSpeedKmH: 903,
    type: '중장거리 대형기',
  },
  {
    id: 'a350',
    name: 'Airbus A350-900 XWB',
    code: 'A359',
    manufacturer: 'Airbus',
    image: '/a350.png',
    capacity: '300 - 350석',
    range: '15,000 km',
    cruiseSpeed: '903 km/h (Mach 0.85)',
    cruiseSpeedKmH: 903,
    type: '중장거리 대형기',
  },
  {
    id: 'b777',
    name: 'Boeing 777-300ER',
    code: 'B77W',
    manufacturer: 'Boeing',
    image: '/b777.png',
    capacity: '350 - 400석',
    range: '13,650 km',
    cruiseSpeed: '892 km/h (Mach 0.84)',
    cruiseSpeedKmH: 892,
    type: '중장거리 대형기',
  },
  {
    id: 'a330',
    name: 'Airbus A330-300',
    code: 'A333',
    manufacturer: 'Airbus',
    image: '/a330.png',
    capacity: '270 - 300석',
    range: '11,750 km',
    cruiseSpeed: '871 km/h (Mach 0.82)',
    cruiseSpeedKmH: 871,
    type: '중장거리 대형기',
  },
  {
    id: 'b737',
    name: 'Boeing 737-800 / MAX 8',
    code: 'B738',
    manufacturer: 'Boeing',
    image: '/b737.png',
    capacity: '160 - 189석',
    range: '6,570 km',
    cruiseSpeed: '840 km/h (Mach 0.79)',
    cruiseSpeedKmH: 840,
    type: '소형/단거리기',
  },
  {
    id: 'a321',
    name: 'Airbus A321neo',
    code: 'A21N',
    manufacturer: 'Airbus',
    image: '/a321.png',
    capacity: '180 - 220석',
    range: '7,400 km',
    cruiseSpeed: '833 km/h (Mach 0.78)',
    cruiseSpeedKmH: 833,
    type: '소형/단거리기',
  },
  {
    id: 'a320',
    name: 'Airbus A320neo',
    code: 'A20N',
    manufacturer: 'Airbus',
    image: '/a320.png',
    capacity: '150 - 180석',
    range: '6,500 km',
    cruiseSpeed: '833 km/h (Mach 0.78)',
    cruiseSpeedKmH: 833,
    type: '소형/단거리기',
  },
  {
    id: 'b747',
    name: 'Boeing 747-8 Intercontinental',
    code: 'B748',
    manufacturer: 'Boeing',
    image: '/b747.png',
    capacity: '368 - 468석',
    range: '14,815 km',
    cruiseSpeed: '910 km/h (Mach 0.855)',
    cruiseSpeedKmH: 910,
    type: '초대형 대형기',
  },
  {
    id: 'a340',
    name: 'Airbus A340-600',
    code: 'A346',
    manufacturer: 'Airbus',
    image: '/a340.png',
    capacity: '320 - 380석',
    range: '14,450 km',
    cruiseSpeed: '871 km/h (Mach 0.82)',
    cruiseSpeedKmH: 871,
    type: '초대형 대형기',
  },
];

export function getAircraftModel(id?: string): AircraftModel {
  if (!id) return AIRCRAFT_MODELS[0];
  return AIRCRAFT_MODELS.find((m) => m.id === id) || AIRCRAFT_MODELS[0];
}
