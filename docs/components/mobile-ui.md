# @aadi/mobile-ui

React Native (Expo) components. Wrap the app once in `AadiMobileProvider` with the **resolved** configuration. The device's light or dark setting is used when the configuration says "system".

```tsx
import { AadiMobileProvider, ScreenContainer, Card, PrimaryButton } from "@aadi/mobile-ui";

<AadiMobileProvider config={config}>
  <ScreenContainer><Card title="Today"><PrimaryButton label="Check in" onPress={checkIn} /></Card></ScreenContainer>
</AadiMobileProvider>
```

| Component | Tenant-configurable | Notes |
|---|---|---|
| `ScreenContainer` | content width | Safe areas, keyboard avoidance, scrolling. Phones in portrait use the full width; tablets and landscape keep a 720pt column (960 for "wide"). |
| `PrimaryButton`, `SecondaryButton` | size, shape | Never below 44pt. `danger` and `busy` supported. |
| `TextInput`, `Select` | border radius | 44pt minimum, 16pt text, labelled for screen readers, error text announced. |
| `Card`, `ListItem`, `Row`, `Caption` | border radius, colours | Wrap instead of overflowing. |
| `Alert`, `ConfirmDialog`, `EmptyState`, `LoadingIndicator` | colours | Dialog works in portrait and landscape. |

Orientation and size rules are in `layoutFor(width, height, contentWidth)`; it is a pure function with unit tests. Components are tested with React Native Web; run the app on a device or simulator before release (see the product's MOBILE.md).
