# Strudel AI Composer - APK Build Guide

## Quick Start (Debian 13 VPS)

### One-Command Setup
```bash
git clone <your-repo-url> strudel-ai-composer
cd strudel-ai-composer
chmod +x setup.sh
./setup.sh
```

The interactive script will:
1. Check/install Node.js 20
2. Install project dependencies
3. Install EAS CLI
4. Guide you through Expo login
5. Configure the build
6. Offer to start the APK build

---

## Manual Commands

### Prerequisites
```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node -v  # Should be v20.x.x
npm -v
```

### Setup
```bash
# Install dependencies
npm install

# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo (create account at expo.dev)
eas login
```

### Build APK
```bash
# Preview build (for testing)
eas build --platform android --profile preview

# Production build (for release)
eas build --platform android --profile production
```

### Check Build Status
```bash
# List all builds
eas build:list

# View build details
eas build:view <build-id>
```

---

## Build Profiles

| Profile | Use Case | Output |
|---------|----------|--------|
| `preview` | Testing & internal distribution | APK |
| `production` | App store / final release | APK |
| `development` | Development with hot reload | APK with dev client |

---

## Download APK

After build completes:
1. Check terminal for download link, OR
2. Visit https://expo.dev → Your Project → Builds
3. Click "Download" on your build

### Install on Device
```bash
# Via USB with adb
sudo apt install adb
adb install path/to/app.apk

# Or transfer APK to device and install manually
```

---

## Troubleshooting

### "eas: command not found"
```bash
npm install -g eas-cli
# Or use npx:
npx eas-cli build --platform android
```

### Build fails with credential errors
```bash
# Let EAS manage credentials automatically
eas build --platform android --profile preview
# Select "Generate new keystore" when prompted
```

### Node version issues
```bash
# Check version
node -v

# Upgrade if below v18
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

---

## Environment Variables

For production builds, set these in your Expo dashboard or `eas.json`:

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_DOMAIN` | Your backend API domain |

---

## Resources

- [Expo EAS Build Docs](https://docs.expo.dev/build/setup/)
- [APK Build Reference](https://docs.expo.dev/build-reference/apk/)
- [Expo Dashboard](https://expo.dev)
