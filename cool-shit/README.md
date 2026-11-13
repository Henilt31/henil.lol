# cool shit: personal journal

Everyone can read. Only you can write. Log in with your passcode or fingerprint.

## Access
- **Live on henil.lol**: Visit `https://henil.lol/cool-shit` or tap the **journal** link in the site footer.
- **Login Modal**: Click the "owner" link in the footer or visit `/#/login`.

## Authentication Methods

### 1. Passcode Login
- Default passcode: `Henil@31` (case-insensitive fallback also accepted)
- Production passcode can also be overridden by setting the `ADMIN_PASSWORD` or `HENIL_PASSCODE` environment variable in Vercel.
- 8 attempts before temporary cooldown.

### 2. Fingerprint (WebAuthn) Login
- Log in with your passcode first.
- In the owner toolbar, click **"enable fingerprint"** to register your device biometric (Touch ID, Windows Hello, or Android fingerprint).
- On subsequent visits, click **"use fingerprint"** for one-tap biometric access.
- Fingerprints can be registered on multiple devices independently.
