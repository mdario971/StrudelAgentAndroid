#!/bin/bash

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${CYAN}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║       Strudel AI Composer - APK Build Setup Script         ║"
echo "║                    For Debian 13 VPS                       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

check_command() {
    command -v "$1" >/dev/null 2>&1
}

echo -e "${YELLOW}[1/6] Checking system requirements...${NC}"

if check_command node; then
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -ge 18 ]; then
        echo -e "${GREEN}✓ Node.js $(node -v) detected${NC}"
    else
        echo -e "${YELLOW}Node.js version too old. Installing Node.js 20...${NC}"
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
else
    echo -e "${YELLOW}Node.js not found. Installing Node.js 20...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

echo -e "${GREEN}✓ Node.js $(node -v) ready${NC}"
echo -e "${GREEN}✓ npm $(npm -v) ready${NC}"

echo ""
echo -e "${YELLOW}[2/6] Installing project dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}"

echo ""
echo -e "${YELLOW}[3/6] Installing EAS CLI...${NC}"
if check_command eas; then
    echo -e "${GREEN}✓ EAS CLI already installed ($(eas --version))${NC}"
else
    npm install -g eas-cli
    echo -e "${GREEN}✓ EAS CLI installed${NC}"
fi

echo ""
echo -e "${YELLOW}[4/6] Expo Account Login${NC}"
echo -e "${CYAN}You need an Expo account to build APKs.${NC}"
echo -e "${CYAN}Create a free account at: https://expo.dev/signup${NC}"
echo ""

if eas whoami 2>/dev/null; then
    CURRENT_USER=$(eas whoami 2>/dev/null)
    echo -e "${GREEN}✓ Already logged in as: ${CURRENT_USER}${NC}"
    echo ""
    read -p "Use this account? (Y/n): " USE_CURRENT
    if [[ "$USE_CURRENT" =~ ^[Nn]$ ]]; then
        eas logout
        eas login
    fi
else
    echo -e "${YELLOW}Please log in to your Expo account:${NC}"
    eas login
fi

echo ""
echo -e "${YELLOW}[5/6] Configuring EAS Build...${NC}"

if [ ! -f "eas.json" ]; then
    echo -e "${YELLOW}Creating eas.json configuration...${NC}"
    eas build:configure
else
    echo -e "${GREEN}✓ eas.json already exists${NC}"
fi

echo ""
echo -e "${YELLOW}[6/6] Ready to Build!${NC}"
echo ""
echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║                    BUILD OPTIONS                           ║${NC}"
echo -e "${CYAN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║  1. Preview APK  - For testing (recommended first build)   ║${NC}"
echo -e "${CYAN}║  2. Production APK - For release                           ║${NC}"
echo -e "${CYAN}║  3. Exit - Build later manually                            ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

read -p "Select build option (1-3): " BUILD_OPTION

case $BUILD_OPTION in
    1)
        echo ""
        echo -e "${YELLOW}Starting Preview APK build...${NC}"
        echo -e "${CYAN}This will upload to Expo's cloud servers and build the APK.${NC}"
        echo -e "${CYAN}Build time: ~10-15 minutes${NC}"
        echo ""
        eas build --platform android --profile preview
        ;;
    2)
        echo ""
        echo -e "${YELLOW}Starting Production APK build...${NC}"
        echo -e "${CYAN}This will create a release-ready APK.${NC}"
        echo ""
        eas build --platform android --profile production
        ;;
    3)
        echo ""
        echo -e "${GREEN}Setup complete! Run these commands later to build:${NC}"
        echo ""
        echo -e "  ${CYAN}Preview APK:${NC}    eas build --platform android --profile preview"
        echo -e "  ${CYAN}Production APK:${NC} eas build --platform android --profile production"
        echo ""
        ;;
    *)
        echo -e "${RED}Invalid option. Exiting.${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    USEFUL COMMANDS                         ║${NC}"
echo -e "${GREEN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║  eas build:list          - View all your builds            ║${NC}"
echo -e "${GREEN}║  eas build:view          - View specific build details     ║${NC}"
echo -e "${GREEN}║  eas whoami              - Check logged in account         ║${NC}"
echo -e "${GREEN}║  eas logout              - Log out of Expo                 ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${CYAN}Build dashboard: https://expo.dev${NC}"
echo ""
