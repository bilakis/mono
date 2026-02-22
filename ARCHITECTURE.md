# ARCHITECTURE.md — Mono

## Overview
Mono is a single-feature React Native (Expo) focus timer. The user names a session, sets a duration, and the timer runs until completion or deliberate abandonment.

## Navigation
Stack navigator (React Navigation) — three screens, no tabs:

```
Setup → Focus → Done → (popToTop) → Setup
```

- `gestureEnabled: false` on all screens (no swipe-back)
- `animation: 'fade'` between all screens
- `navigation.replace('Done')` from Focus — removes Focus from stack so back never returns to a dead timer
- `navigation.popToTop()` from Done — clears entire stack back to Setup

## Screen Responsibilities

| Screen | File | Role |
|---|---|---|
| SetupScreen | `src/screens/SetupScreen.tsx` | Task name input + duration picker + START |
| FocusScreen | `src/screens/FocusScreen.tsx` | Active countdown + Give Up friction + keep-awake |
| DoneScreen | `src/screens/DoneScreen.tsx` | Completion display + restart |

## State Management
No global state. Navigation params carry session data:
- `Setup → Focus`: `{ taskName, durationSeconds }`
- `Focus → Done`: `{ taskName, durationSeconds, didComplete }`

## Timer Logic (`src/hooks/useTimer.ts`)
- `setInterval` at 1-second intervals
- Functional `setState(prev => ...)` pattern — prevents stale closure bugs
- `useRef` holds the interval ID (no re-render on change)
- Completion detected inside the interval when `prev <= 1`
- `onComplete(didComplete: boolean)` callback fires via `setTimeout(fn, 0)` to avoid calling from within setState

## Exit Friction (FocusScreen)
Three layers prevent accidental session exit:
1. `gestureEnabled: false` — no swipe-back gesture
2. 1.5-second long press required to trigger Give Up confirmation (Reanimated progress bar gives visual feedback)
3. Confirmation modal with "Keep Going" as the primary action

## Package Roles

| Package | Purpose |
|---|---|
| `expo-keep-awake` | Prevents screen sleep during focus session |
| `expo-haptics` | Tactile feedback: chip select, START, Give Up warning, Done success |
| `react-native-reanimated` | Timer pulse animation, hold-progress bar, Done entrance fade |
| `react-native-gesture-handler` | `LongPress` gesture for Give Up |
| `@react-navigation/stack` | Screen stack navigation |
| `react-native-safe-area-context` | Safe area insets on notched iPhones |

## Design System (`src/constants/theme.ts`)
Single source of truth for all colors, spacing, typography, and border radii.
All components import from `theme` — no magic numbers in component files.

Key values:
- Background: `#0A0A0A`
- Accent: `#FF3B30`
- Timer: 88px, weight 800, `fontVariant: ['tabular-nums']`

## Testing with Expo Go
```bash
npx expo start
# Scan QR with iPhone Camera app → opens in Expo Go
```
If LAN connection fails: `npx expo start --tunnel`
