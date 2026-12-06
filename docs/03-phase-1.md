# Phase 1 — Project foundation

**Deliverable:** a working app shell that runs on Android (via Expo Go) and in a browser.
Placeholder screens show the navigation and the visual direction. There's no data yet.

## What was built

| Piece | File(s) | What it does |
|---|---|---|
| Entry point | `package.json` → `"main": "expo-router/entry"` | Hands startup to Expo Router, which reads `src/app/` |
| App config | `app.json` | App name, URL scheme `sparkhabit://` (for links into the app later), web settings |
| Root layout | `src/app/_layout.js` | Loads fonts, sets the status bar, stacks screens. "Add habit" slides up as a modal |
| Tabs | `src/app/(tabs)/_layout.js` | Today · Progress · Memories · Settings. **Bottom bar on phones, sidebar from 768px wide** |
| Screens | `src/app/(tabs)/*.js`, `habits/new.js`, `welcome.js`, `+not-found.js` | Placeholders with friendly empty states |
| Design tokens | `src/theme/tokens.js` | The only place colours, spacing and radii are defined |
| Typography | `src/theme/fonts.js` | Font loading and text styles (display, title, heading, body, caption, label) |
| UI primitives | `src/components/ui/` | `AppText`, `Button`, `Card`, `Screen`, `EmptyState` |
| Path alias | `jsconfig.json` | `@/components/...` instead of `../../../components/...` |
| Web hosting | `vercel.json` | Builds the web version and sends every URL to `index.html` |
| Env template | `.env.example` | Variable names for Phase 2. Real values go in `.env.local` (git-ignored) |

## Key concepts

**File-based routing.** In Expo Router, a file's path *is* its URL:
`src/app/habits/new.js` → `/habits/new`. A folder in parentheses, like `(tabs)`, groups screens under one layout without appearing in the URL.

**Layouts.** A `_layout.js` wraps the screens in its folder. The root layout is a **Stack** (screens pile on top of each other). The `(tabs)` layout is a **tab navigator**.

**No CSS in React Native.** There are no `div`s or stylesheets:
- `View` is the box, and `Text` holds *all* text.
- Styles are JavaScript objects (`StyleSheet.create`). Flexbox is the default layout, and its default direction is `column`, not `row`.
- There's no style inheritance. That's why `AppText` exists: it applies the font and colour that CSS would normally inherit from `body`.

**Custom fonts on Android.** Each weight is its own font file with its own name (`PlusJakartaSans_600SemiBold`). `fontWeight` doesn't switch between them, so `fonts.js` names them explicitly.

**Responsive layout.** `useWindowDimensions()` gives the current window width and re-renders on resize or rotation. Below 768px the tabs sit at the bottom (thumb reach). Above it, they become a sidebar.

**Safe areas.** Phones have notches and gesture bars. `SafeAreaView` and `useSafeAreaInsets()` keep content and the tab bar clear of them.

## Dependencies added

The Expo package itself sets the versions (`npx expo install` picks versions matched to the SDK).

| Package | Why |
|---|---|
| `expo`, `react`, `react-native` | The platform itself |
| `expo-router` | File-based navigation (Stack, Tabs, links, URLs) |
| `react-native-screens`, `react-native-safe-area-context` | Required by Expo Router: native screen containers and notch/gesture-bar insets |
| `expo-linking`, `expo-constants` | Required by Expo Router: URLs and app config at runtime |
| `react-dom`, `react-native-web` | Lets the same components render in a browser (the web version) |
| `expo-font` | Loads custom fonts |
| `@expo/vector-icons` | Tab icons (Ionicons) |
| `@expo-google-fonts/*` (4 families) | Font candidates. The three not chosen will be **removed** once you pick one |
| `expo-status-bar` | Controls the phone's status bar colour |

## How it was tested
- `npm run build:web` compiles with no errors.
- Playwright (a headless browser) loaded every screen at **phone (390px), tablet (820px) and laptop (1366px)** widths:
  - no runtime or console errors
  - Today → "Add a habit" → close → Memories tab navigates correctly
- Fixed during testing: tab labels were clipped ("Todav") and the sidebar was too wide.
- **Not tested here:** a real Android device. This environment has no Android emulator, so Expo Go on your phone is the check (see README).
