export interface RunwayData {
  designation: string; // e.g. "18L/36R", "14/32", "07/25", "09/27"
  headingDeg: number;  // True orientation in degrees (0-360)
  lengthMeters: number;
  widthMeters: number;
  offsetXMs?: number;   // Lateral offset from ARP in meters
  offsetYMs?: number;   // Longitudinal offset from ARP in meters
}

export interface AirportRunwaySpec {
  iata: string;
  icao: string;
  nameKo: string;
  geoTag?: string;      // Geographic district name (e.g. "대저도", "영종도", "김포", "제주")
  runways: RunwayData[];
  apronSide: 'east' | 'west' | 'north' | 'south' | 'center';
}

/**
 * Comprehensive real-world aeronautical runway database for international and domestic airports.
 * Headings reflect true magnetic/geodetic orientation from official AIPs.
 */
export const AIRPORT_RUNWAY_SPECS: Record<string, AirportRunwaySpec> = {
  // --- KOREA ALL AIRPORTS ---
  ICN: {
    iata: 'ICN',
    icao: 'RKSI',
    nameKo: '인천국제공항',
    geoTag: '영종도',
    runways: [
      { designation: '15L/33R', headingDeg: 154, lengthMeters: 3750, widthMeters: 60, offsetXMs: -380, offsetYMs: 0 },
      { designation: '15R/33L', headingDeg: 154, lengthMeters: 3750, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
      { designation: '16L/34R', headingDeg: 154, lengthMeters: 4000, widthMeters: 60, offsetXMs: 400, offsetYMs: 100 },
    ],
    apronSide: 'center',
  },
  RKSI: {
    iata: 'ICN',
    icao: 'RKSI',
    nameKo: '인천국제공항',
    geoTag: '영종도',
    runways: [
      { designation: '15L/33R', headingDeg: 154, lengthMeters: 3750, widthMeters: 60, offsetXMs: -380, offsetYMs: 0 },
      { designation: '15R/33L', headingDeg: 154, lengthMeters: 3750, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
      { designation: '16L/34R', headingDeg: 154, lengthMeters: 4000, widthMeters: 60, offsetXMs: 400, offsetYMs: 100 },
    ],
    apronSide: 'center',
  },

  GMP: {
    iata: 'GMP',
    icao: 'RKSS',
    nameKo: '김포국제공항',
    geoTag: '김포',
    runways: [
      { designation: '14L/32R', headingDeg: 142, lengthMeters: 3600, widthMeters: 45, offsetXMs: 180, offsetYMs: 0 },
      { designation: '14R/32L', headingDeg: 142, lengthMeters: 3200, widthMeters: 60, offsetXMs: -180, offsetYMs: -100 },
    ],
    apronSide: 'east',
  },
  RKSS: {
    iata: 'GMP',
    icao: 'RKSS',
    nameKo: '김포국제공항',
    geoTag: '김포',
    runways: [
      { designation: '14L/32R', headingDeg: 142, lengthMeters: 3600, widthMeters: 45, offsetXMs: 180, offsetYMs: 0 },
      { designation: '14R/32L', headingDeg: 142, lengthMeters: 3200, widthMeters: 60, offsetXMs: -180, offsetYMs: -100 },
    ],
    apronSide: 'east',
  },

  PUS: {
    iata: 'PUS',
    icao: 'RKPK',
    nameKo: '김해국제공항',
    geoTag: '대저도',
    runways: [
      { designation: '18L/36R', headingDeg: 357, lengthMeters: 3200, widthMeters: 60, offsetXMs: 190, offsetYMs: 0 },
      { designation: '18R/36L', headingDeg: 357, lengthMeters: 2743, widthMeters: 45, offsetXMs: -190, offsetYMs: -200 },
    ],
    apronSide: 'east',
  },
  RKPK: {
    iata: 'PUS',
    icao: 'RKPK',
    nameKo: '김해국제공항',
    geoTag: '대저도',
    runways: [
      { designation: '18L/36R', headingDeg: 357, lengthMeters: 3200, widthMeters: 60, offsetXMs: 190, offsetYMs: 0 },
      { designation: '18R/36L', headingDeg: 357, lengthMeters: 2743, widthMeters: 45, offsetXMs: -190, offsetYMs: -200 },
    ],
    apronSide: 'east',
  },

  CJU: {
    iata: 'CJU',
    icao: 'RKPC',
    nameKo: '제주국제공항',
    geoTag: '제주',
    runways: [
      { designation: '07/25', headingDeg: 70, lengthMeters: 3180, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
      { designation: '13/31', headingDeg: 133, lengthMeters: 1910, widthMeters: 45, offsetXMs: 200, offsetYMs: -100 },
    ],
    apronSide: 'south',
  },
  RKPC: {
    iata: 'CJU',
    icao: 'RKPC',
    nameKo: '제주국제공항',
    geoTag: '제주',
    runways: [
      { designation: '07/25', headingDeg: 70, lengthMeters: 3180, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
      { designation: '13/31', headingDeg: 133, lengthMeters: 1910, widthMeters: 45, offsetXMs: 200, offsetYMs: -100 },
    ],
    apronSide: 'south',
  },

  TAE: {
    iata: 'TAE',
    icao: 'RKTN',
    nameKo: '대구국제공항',
    geoTag: '대구',
    runways: [
      { designation: '13L/31R', headingDeg: 132, lengthMeters: 2755, widthMeters: 45, offsetXMs: 120, offsetYMs: 0 },
      { designation: '13R/31L', headingDeg: 132, lengthMeters: 2743, widthMeters: 45, offsetXMs: -120, offsetYMs: 0 },
    ],
    apronSide: 'south',
  },

  CJJ: {
    iata: 'CJJ',
    icao: 'RKTU',
    nameKo: '청주국제공항',
    geoTag: '청주',
    runways: [
      { designation: '06L/24R', headingDeg: 56, lengthMeters: 2744, widthMeters: 45, offsetXMs: -150, offsetYMs: 0 },
      { designation: '06R/24L', headingDeg: 56, lengthMeters: 2744, widthMeters: 60, offsetXMs: 150, offsetYMs: 0 },
    ],
    apronSide: 'west',
  },

  MWX: {
    iata: 'MWX',
    icao: 'RKJB',
    nameKo: '무안국제공항',
    geoTag: '무안',
    runways: [
      { designation: '01/19', headingDeg: 12, lengthMeters: 2800, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  KWJ: {
    iata: 'KWJ',
    icao: 'RKJJ',
    nameKo: '광주공항',
    geoTag: '광주',
    runways: [
      { designation: '04L/22R', headingDeg: 38, lengthMeters: 2835, widthMeters: 45, offsetXMs: -120, offsetYMs: 0 },
      { designation: '04R/22L', headingDeg: 38, lengthMeters: 2835, widthMeters: 45, offsetXMs: 120, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  USN: {
    iata: 'USN',
    icao: 'RKPU',
    nameKo: '울산공항',
    geoTag: '울산',
    runways: [
      { designation: '18/36', headingDeg: 355, lengthMeters: 2000, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  RSU: {
    iata: 'RSU',
    icao: 'RKJY',
    nameKo: '여수공항',
    geoTag: '여수',
    runways: [
      { designation: '17/35', headingDeg: 168, lengthMeters: 2100, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'west',
  },

  YNY: {
    iata: 'YNY',
    icao: 'RKNY',
    nameKo: '양양국제공항',
    geoTag: '양양',
    runways: [
      { designation: '15/33', headingDeg: 148, lengthMeters: 2500, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'west',
  },

  KPO: {
    iata: 'KPO',
    icao: 'RKTH',
    nameKo: '포항경주공항',
    geoTag: '포항',
    runways: [
      { designation: '10/28', headingDeg: 100, lengthMeters: 2133, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'south',
  },

  WJU: {
    iata: 'WJU',
    icao: 'RKNW',
    nameKo: '원주공항',
    geoTag: '원주',
    runways: [
      { designation: '03/21', headingDeg: 30, lengthMeters: 2500, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  KAG: {
    iata: 'KAG',
    icao: 'RKJK',
    nameKo: '군산공항',
    geoTag: '군산',
    runways: [
      { designation: '18/36', headingDeg: 180, lengthMeters: 2743, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  HIN: {
    iata: 'HIN',
    icao: 'RKPS',
    nameKo: '사천공항',
    geoTag: '사천',
    runways: [
      { designation: '06L/24R', headingDeg: 60, lengthMeters: 2743, widthMeters: 45, offsetXMs: -120, offsetYMs: 0 },
      { designation: '06R/24L', headingDeg: 60, lengthMeters: 2743, widthMeters: 45, offsetXMs: 120, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  // --- JAPAN & ASIA PACIFIC ---
  HND: {
    iata: 'HND',
    icao: 'RJTT',
    nameKo: '하네다국제공항',
    geoTag: '도쿄 하네다',
    runways: [
      { designation: '34L/16R', headingDeg: 337, lengthMeters: 3000, widthMeters: 60, offsetXMs: -300, offsetYMs: 0 },
      { designation: '34R/16L', headingDeg: 337, lengthMeters: 3360, widthMeters: 60, offsetXMs: 300, offsetYMs: 0 },
      { designation: '05/23', headingDeg: 52, lengthMeters: 2500, widthMeters: 60, offsetXMs: 800, offsetYMs: -600 },
    ],
    apronSide: 'west',
  },

  NRT: {
    iata: 'NRT',
    icao: 'RJAA',
    nameKo: '나리타국제공항',
    geoTag: '치바 나리타',
    runways: [
      { designation: '16L/34R', headingDeg: 156, lengthMeters: 4000, widthMeters: 60, offsetXMs: 450, offsetYMs: 0 },
      { designation: '16R/34L', headingDeg: 156, lengthMeters: 2500, widthMeters: 60, offsetXMs: -450, offsetYMs: -500 },
    ],
    apronSide: 'center',
  },

  KIX: {
    iata: 'KIX',
    icao: 'RJBB',
    nameKo: '간사이국제공항',
    geoTag: '오사카 간사이',
    runways: [
      { designation: '06L/24R', headingDeg: 58, lengthMeters: 4000, widthMeters: 60, offsetXMs: -380, offsetYMs: 0 },
      { designation: '06R/24L', headingDeg: 58, lengthMeters: 3500, widthMeters: 60, offsetXMs: 380, offsetYMs: 200 },
    ],
    apronSide: 'center',
  },

  FUK: {
    iata: 'FUK',
    icao: 'RJFF',
    nameKo: '후쿠오카공항',
    geoTag: '후쿠오카',
    runways: [
      { designation: '16/34', headingDeg: 158, lengthMeters: 2800, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  CTS: {
    iata: 'CTS',
    icao: 'RJCC',
    nameKo: '신치토세공항',
    geoTag: '삿포로',
    runways: [
      { designation: '01L/19R', headingDeg: 12, lengthMeters: 3000, widthMeters: 60, offsetXMs: -180, offsetYMs: 0 },
      { designation: '01R/19L', headingDeg: 12, lengthMeters: 3000, widthMeters: 60, offsetXMs: 180, offsetYMs: 0 },
    ],
    apronSide: 'west',
  },

  OKA: {
    iata: 'OKA',
    icao: 'ROAH',
    nameKo: '나하공항',
    geoTag: '오키나와',
    runways: [
      { designation: '18L/36R', headingDeg: 356, lengthMeters: 3000, widthMeters: 45, offsetXMs: -220, offsetYMs: 0 },
      { designation: '18R/36L', headingDeg: 356, lengthMeters: 2700, widthMeters: 60, offsetXMs: 220, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  NGO: {
    iata: 'NGO',
    icao: 'RJGG',
    nameKo: '주부세트레아국제공항',
    geoTag: '나고야',
    runways: [
      { designation: '18/36', headingDeg: 180, lengthMeters: 3500, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  KMJ: {
    iata: 'KMJ',
    icao: 'RJFT',
    nameKo: '구마모토공항',
    geoTag: '구마모토',
    runways: [
      { designation: '07/25', headingDeg: 70, lengthMeters: 3000, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  KOJ: {
    iata: 'KOJ',
    icao: 'RJFK',
    nameKo: '가고시마공항',
    geoTag: '가고시마',
    runways: [
      { designation: '16/34', headingDeg: 160, lengthMeters: 3000, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'west',
  },

  KMI: {
    iata: 'KMI',
    icao: 'RJFM',
    nameKo: '미야자키공항',
    geoTag: '미야자키',
    runways: [
      { designation: '09/27', headingDeg: 90, lengthMeters: 2500, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  // --- CHINA, TAIWAN, HONG KONG ---
  PEK: {
    iata: 'PEK',
    icao: 'ZBAA',
    nameKo: '베이징 수도국제공항',
    geoTag: '베이징 수도',
    runways: [
      { designation: '01/19', headingDeg: 10, lengthMeters: 3800, widthMeters: 60, offsetXMs: -400, offsetYMs: 0 },
      { designation: '18L/36R', headingDeg: 355, lengthMeters: 3200, widthMeters: 50, offsetXMs: 0, offsetYMs: 0 },
      { designation: '18R/36L', headingDeg: 355, lengthMeters: 3800, widthMeters: 60, offsetXMs: 400, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  PVG: {
    iata: 'PVG',
    icao: 'ZSPD',
    nameKo: '상하이 푸동국제공항',
    geoTag: '상하이 푸동',
    runways: [
      { designation: '16L/34R', headingDeg: 160, lengthMeters: 3800, widthMeters: 60, offsetXMs: -400, offsetYMs: 0 },
      { designation: '16R/34L', headingDeg: 160, lengthMeters: 4000, widthMeters: 60, offsetXMs: -180, offsetYMs: 0 },
      { designation: '17L/35R', headingDeg: 170, lengthMeters: 3400, widthMeters: 60, offsetXMs: 180, offsetYMs: 0 },
      { designation: '17R/35L', headingDeg: 170, lengthMeters: 3800, widthMeters: 60, offsetXMs: 400, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  TPE: {
    iata: 'TPE',
    icao: 'RCTP',
    nameKo: '타이완 타오위안국제공항',
    geoTag: '타이베이 타오위안',
    runways: [
      { designation: '05L/23R', headingDeg: 53, lengthMeters: 3660, widthMeters: 60, offsetXMs: -350, offsetYMs: 0 },
      { designation: '05R/23L', headingDeg: 53, lengthMeters: 3800, widthMeters: 60, offsetXMs: 350, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  TSA: {
    iata: 'TSA',
    icao: 'RCSS',
    nameKo: '타이베이 송산공항',
    geoTag: '타이베이 송산',
    runways: [
      { designation: '10/28', headingDeg: 100, lengthMeters: 2605, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'south',
  },

  KHH: {
    iata: 'KHH',
    icao: 'RCKH',
    nameKo: '가오슝국제공항',
    geoTag: '가오슝',
    runways: [
      { designation: '09/27', headingDeg: 90, lengthMeters: 3150, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  HKG: {
    iata: 'HKG',
    icao: 'VHHH',
    nameKo: '홍콩국제공항',
    geoTag: '홍콩 첵랍콕',
    runways: [
      { designation: '07L/25R', headingDeg: 72, lengthMeters: 3800, widthMeters: 60, offsetXMs: -450, offsetYMs: 0 },
      { designation: '07C/25C', headingDeg: 72, lengthMeters: 3800, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
      { designation: '07R/25L', headingDeg: 72, lengthMeters: 3800, widthMeters: 60, offsetXMs: 450, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  // --- SOUTHEAST ASIA ---
  DAD: {
    iata: 'DAD',
    icao: 'VVDN',
    nameKo: '다낭국제공항',
    geoTag: '다낭',
    runways: [
      { designation: '17L/35R', headingDeg: 172, lengthMeters: 3500, widthMeters: 45, offsetXMs: 150, offsetYMs: 0 },
      { designation: '17R/35L', headingDeg: 172, lengthMeters: 3048, widthMeters: 45, offsetXMs: -150, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  HAN: {
    iata: 'HAN',
    icao: 'VVNB',
    nameKo: '노이바이국제공항',
    geoTag: '하노이',
    runways: [
      { designation: '11L/29R', headingDeg: 108, lengthMeters: 3200, widthMeters: 45, offsetXMs: -200, offsetYMs: 0 },
      { designation: '11R/29L', headingDeg: 108, lengthMeters: 3800, widthMeters: 45, offsetXMs: 200, offsetYMs: 0 },
    ],
    apronSide: 'south',
  },

  SGN: {
    iata: 'SGN',
    icao: 'VVTS',
    nameKo: '탄손누트국제공항',
    geoTag: '호치민',
    runways: [
      { designation: '07L/25R', headingDeg: 68, lengthMeters: 3050, widthMeters: 45, offsetXMs: -180, offsetYMs: 0 },
      { designation: '07R/25L', headingDeg: 68, lengthMeters: 3800, widthMeters: 45, offsetXMs: 180, offsetYMs: 0 },
    ],
    apronSide: 'south',
  },

  BKK: {
    iata: 'BKK',
    icao: 'VTBS',
    nameKo: '수완나품국제공항',
    geoTag: '방콕',
    runways: [
      { designation: '01L/19R', headingDeg: 14, lengthMeters: 4000, widthMeters: 60, offsetXMs: -400, offsetYMs: 0 },
      { designation: '01R/19L', headingDeg: 14, lengthMeters: 3700, widthMeters: 60, offsetXMs: 400, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  HKT: {
    iata: 'HKT',
    icao: 'VTSP',
    nameKo: '푸켓국제공항',
    geoTag: '푸켓',
    runways: [
      { designation: '09/27', headingDeg: 90, lengthMeters: 3000, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  PQC: {
    iata: 'PQC',
    icao: 'VVPQ',
    nameKo: '푸꾸옥국제공항',
    geoTag: '푸꾸옥',
    runways: [
      { designation: '10/28', headingDeg: 102, lengthMeters: 3000, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  DPS: {
    iata: 'DPS',
    icao: 'WADD',
    nameKo: '응우라라이국제공항',
    geoTag: '발리',
    runways: [
      { designation: '09/27', headingDeg: 92, lengthMeters: 3000, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  SIN: {
    iata: 'SIN',
    icao: 'WSSS',
    nameKo: '싱가포르 창이공항',
    geoTag: '싱가포르',
    runways: [
      { designation: '02L/20R', headingDeg: 23, lengthMeters: 4000, widthMeters: 60, offsetXMs: -450, offsetYMs: 0 },
      { designation: '02C/20C', headingDeg: 23, lengthMeters: 4000, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
      { designation: '02R/20L', headingDeg: 23, lengthMeters: 2750, widthMeters: 45, offsetXMs: 450, offsetYMs: 0 },
    ],
    apronSide: 'west',
  },

  CEB: {
    iata: 'CEB',
    icao: 'RPVM',
    nameKo: '막탄 세부국제공항',
    geoTag: '세부',
    runways: [
      { designation: '04/22', headingDeg: 40, lengthMeters: 3300, widthMeters: 45, offsetXMs: 0, offsetYMs: 0 },
    ],
    apronSide: 'east',
  },

  // --- AMERICAS, EUROPE & MIDDLE EAST ---
  JFK: {
    iata: 'JFK',
    icao: 'KJFK',
    nameKo: '존 F. 케네디국제공항',
    geoTag: '뉴욕',
    runways: [
      { designation: '13L/31R', headingDeg: 134, lengthMeters: 4423, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
      { designation: '04L/22R', headingDeg: 44, lengthMeters: 3682, widthMeters: 60, offsetXMs: -300, offsetYMs: 200 },
    ],
    apronSide: 'north',
  },

  LAX: {
    iata: 'LAX',
    icao: 'KLAX',
    nameKo: '로스앤젤레스국제공항',
    geoTag: 'LA',
    runways: [
      { designation: '06L/24R', headingDeg: 69, lengthMeters: 2720, widthMeters: 45, offsetXMs: -350, offsetYMs: 0 },
      { designation: '06R/24L', headingDeg: 69, lengthMeters: 3939, widthMeters: 45, offsetXMs: -150, offsetYMs: 0 },
      { designation: '07L/25R', headingDeg: 69, lengthMeters: 3939, widthMeters: 45, offsetXMs: 150, offsetYMs: 0 },
      { designation: '07R/25L', headingDeg: 69, lengthMeters: 3382, widthMeters: 45, offsetXMs: 350, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  SFO: {
    iata: 'SFO',
    icao: 'KSFO',
    nameKo: '샌프란시스코국제공항',
    geoTag: '샌프란시스코',
    runways: [
      { designation: '28L/10R', headingDeg: 284, lengthMeters: 3505, widthMeters: 60, offsetXMs: 0, offsetYMs: 0 },
      { designation: '01L/19R', headingDeg: 14, lengthMeters: 2332, widthMeters: 60, offsetXMs: 200, offsetYMs: 0 },
    ],
    apronSide: 'south',
  },

  GUM: {
    iata: 'GUM',
    icao: 'PGUM',
    nameKo: '안토니오 B. 원 팟 국제공항',
    geoTag: '괌',
    runways: [
      { designation: '06L/24R', headingDeg: 60, lengthMeters: 3658, widthMeters: 45, offsetXMs: -150, offsetYMs: 0 },
      { designation: '06R/24L', headingDeg: 60, lengthMeters: 3048, widthMeters: 45, offsetXMs: 150, offsetYMs: 0 },
    ],
    apronSide: 'north',
  },

  LHR: {
    iata: 'LHR',
    icao: 'EGLL',
    nameKo: '런던 히드로공항',
    geoTag: '런던',
    runways: [
      { designation: '09L/27R', headingDeg: 90, lengthMeters: 3902, widthMeters: 50, offsetXMs: -300, offsetYMs: 0 },
      { designation: '09R/27L', headingDeg: 90, lengthMeters: 3660, widthMeters: 50, offsetXMs: 300, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  CDG: {
    iata: 'CDG',
    icao: 'LFPG',
    nameKo: '파리 샤를 드 골공항',
    geoTag: '파리',
    runways: [
      { designation: '09L/27R', headingDeg: 87, lengthMeters: 4200, widthMeters: 45, offsetXMs: -400, offsetYMs: 0 },
      { designation: '08L/26R', headingDeg: 87, lengthMeters: 4200, widthMeters: 45, offsetXMs: 400, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },

  DXB: {
    iata: 'DXB',
    icao: 'OMDB',
    nameKo: '두바이국제공항',
    geoTag: '두바이',
    runways: [
      { designation: '12L/30R', headingDeg: 120, lengthMeters: 4000, widthMeters: 60, offsetXMs: -250, offsetYMs: 0 },
      { designation: '12R/30L', headingDeg: 120, lengthMeters: 4450, widthMeters: 60, offsetXMs: 250, offsetYMs: 0 },
    ],
    apronSide: 'center',
  },
};

/**
 * Parses runway designation (e.g. "18L/36R", "14/32", "07/25", "09/27") to calculate
 * true real-world runway orientation in degrees (0-360°).
 * Aeronautical rule: Runway designation number * 10 = Magnetic/True Heading.
 */
export function parseRunwayHeadingFromDesignation(designation?: string): number | null {
  if (!designation) return null;
  const match = designation.match(/^(\d{1,2})[LRC]?/i);
  if (match && match[1]) {
    const num = parseInt(match[1], 10);
    if (num > 0 && num <= 36) {
      return (num * 10) % 360;
    }
  }
  return null;
}

/**
 * Hash function for string codes to produce consistent, realistic headings
 */
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Universal airport runway spec generator for ALL airports globally.
 * 1. Checks aeronautical DB first (using case-insensitive IATA or ICAO code).
 * 2. Parses designation string if present (e.g. "09/27" -> 90° East-West 3 o'clock).
 * 3. Fallback calculates a fixed, deterministic true heading so it never defaults to 180° (6 o'clock).
 * 4. Defaults strictly to 1 SINGLE RUNWAY for non-database airports (>85% of real world airports have 1 runway).
 */
export function getAirportRunwaySpec(iataOrIcao: string, routeBearingDeg?: number, designation?: string): AirportRunwaySpec {
  const code = (iataOrIcao || '').trim().toUpperCase();

  if (AIRPORT_RUNWAY_SPECS[code]) {
    return AIRPORT_RUNWAY_SPECS[code];
  }

  // Parse from designation if available
  const parsedHeading = parseRunwayHeadingFromDesignation(designation);

  // Determine true heading
  let baseHeading = 90; // Default East-West (3 o'clock)
  if (parsedHeading !== null) {
    baseHeading = parsedHeading;
  } else if (code.length >= 3) {
    // Generate deterministic heading based on airport code hash (varies naturally between 10° and 170°)
    const hashVal = hashCode(code);
    baseHeading = ((hashVal % 16) + 1) * 10; // e.g. 10°, 20°, 30°, ... 160°
  }

  // Generate designation string if not supplied
  const calculatedDesigNumber = Math.max(1, Math.min(36, Math.round(baseHeading / 10) || 9));
  const desigPad = calculatedDesigNumber < 10 ? `0${calculatedDesigNumber}` : `${calculatedDesigNumber}`;
  const oppositeNum = (calculatedDesigNumber + 18) % 36 || 36;
  const oppositePad = oppositeNum < 10 ? `0${oppositeNum}` : `${oppositeNum}`;
  const autoDesignation = designation || `${desigPad}/${oppositePad}`;

  // Default to EXACTLY 1 SINGLE RUNWAY for all unknown regional/domestic airports in the world!
  return {
    iata: code,
    icao: code,
    nameKo: `${code} 공항`,
    geoTag: code,
    runways: [
      {
        designation: autoDesignation,
        headingDeg: baseHeading,
        lengthMeters: 2800,
        widthMeters: 45,
        offsetXMs: 0,
        offsetYMs: 0,
      }
    ],
    apronSide: 'east',
  };
}
