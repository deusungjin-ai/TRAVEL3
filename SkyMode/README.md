# SkyMode

BLE 기반 오프라인 멀티플레이어 마피아 게임

## 개요

인터넷/서버 없이 **BLE(Bluetooth Low Energy)** 만으로 기내 근거리 기기 간 마피아 게임을 진행하는 React Native 크로스플랫폼 앱입니다.

## 기술 스택

| 기술 | 용도 |
|---|---|
| React Native 0.76 | 크로스플랫폼 프레임워크 |
| TypeScript | 타입 안전 코드 |
| react-native-ble-plx | BLE Central (Client) |
| react-native-multi-ble-peripheral | BLE Peripheral (Host) |
| Zustand | 전역 상태 관리 |
| React Navigation | 화면 네비게이션 |
| Reanimated | 애니메이션 |

## 설치

```bash
npm install
```

### iOS
```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

### Android
```bash
npx react-native run-android
```

## 프로젝트 구조

```
src/
├── game/       # 게임 핵심 로직 (BLE 독립, 순수 TypeScript)
├── ble/        # BLE 통신 계층
├── state/      # Zustand 전역 상태
├── screens/    # 화면 컴포넌트
├── components/ # 재사용 UI 컴포넌트
├── hooks/      # 커스텀 React 훅
└── utils/      # 유틸리티
```

## 테스트

```bash
# 전체 테스트
npm test

# 게임 로직만
npm run test:game

# BLE 프로토콜만
npm run test:ble
```

## 역할

| 역할 | 설명 |
|---|---|
| 시민 👤 | 토론과 투표로 마피아를 찾아내세요 |
| 마피아 🔪 | 밤마다 한 명을 제거하세요 |
| 의사 💉 | 밤마다 한 명을 보호할 수 있습니다 |
| 경찰 🔍 | 밤마다 한 명의 정체를 조사할 수 있습니다 |

## 게임 흐름

```
로비 → 역할 배정 → 밤 → 낮 토론 → 투표 → 결과 → (반복 or 종료)
```
