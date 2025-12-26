# Design Guidelines: Strudel AI Mobile - Live Coding Music Generator

## Application Overview
A mobile-first Android application for AI-powered live music coding, featuring dual modes for music creation (Simple) and live performance (DJ Mode). The app combines natural language AI prompts with Strudel live coding in an intuitive, touch-optimized interface.

## Architecture Decisions

### Authentication
**No authentication required** - This is a single-user creative tool with local storage.
- Include a **Settings screen** accessible from tab navigation with:
  - User display name field (local only)
  - App preferences (theme selection, default volume)
  - About section with links to Strudel.cc documentation
  - Clear saved snippets option (with confirmation dialog)

### Navigation
**Tab Navigation** (2 tabs)
- **Simple Mode** tab (center-aligned icon: music note)
- **DJ Mode** tab (center-aligned icon: mixing console/crossfader)
- Settings accessible via header right button (gear icon) on both tabs

Each screen uses a **transparent header** with:
- Left button: None (primary navigation via tabs)
- Right button: Settings gear icon (Simple Mode), Save snippet icon (DJ Mode)
- No search bar needed

### Screen Specifications

#### Simple Mode Screen
**Purpose:** Single-editor focused music creation with AI assistance

**Layout:**
- Transparent header (height: 56dp)
- Scrollable root view with safe area insets:
  - Top: headerHeight + 16dp
  - Bottom: tabBarHeight + 16dp
- Main content sections (top to bottom):
  1. AI Prompt Card (fixed height: 120dp)
  2. Code Editor Card (flexible height, minimum 300dp)
  3. Quick Insert Toolbar (horizontal scroll, height: 80dp)
  4. Tutorial Panel (collapsible accordion, collapsed: 48dp header, expanded: up to 400dp)

**Components:**
- AI Prompt input with multi-line text field, channel selector chip (Preview/Master), and Generate button
- Floating Play/Stop button (bottom right, 56dp diameter)
- Volume slider (horizontal, appears below play button when playing)
- Code editor with line numbers and syntax highlighting
- Quick Insert: horizontal scrollable row of pattern cards (72dp × 72dp each)
- Tutorial accordion with expandable content sections

**Safe Area Insets:**
- Top: headerHeight (56dp) + 16dp
- Bottom: tabBarHeight (56dp) + 16dp

#### DJ Mode Screen
**Purpose:** Live performance mixing with Preview and Master channels

**Layout:**
- Transparent header
- Non-scrollable root view (fixed layout) with safe area insets:
  - Top: headerHeight + 16dp
  - Bottom: tabBarHeight + 16dp
- Split-screen layout:
  1. Top half: Preview Channel (orange accent)
     - AI Prompt input (60dp)
     - Code Editor (flexible, fills remaining space)
  2. Middle: Crossfader Control (80dp fixed height)
     - Horizontal slider with Preview (left) and Master (right) labels
     - Send to Master button (centered below slider)
  3. Bottom half: Master Channel (green accent)
     - Code Editor (flexible, fills remaining space)
     - Play/Stop controls overlay (bottom right corner)

**Components:**
- Dual code editors with color-coded borders (Preview: orange #FF6B35, Master: green #4CAF50)
- Crossfader slider (custom styled, 300dp wide)
- Send Preview → Master button (48dp height, full width, green background)
- Floating Play/Stop button for each channel (48dp diameter)

**Safe Area Insets:**
- Top: headerHeight (56dp) + 16dp
- Bottom: tabBarHeight (56dp) + 16dp

#### Settings Screen (Modal)
- Full-screen modal presentation
- Header with "Settings" title and Close button (left)
- Scrollable form with sections:
  - User Preferences
  - Saved Snippets (list view)
  - About & Help
  - Clear Data (danger zone at bottom)

## Design System

### Color Palette
**Primary Colors:**
- Background: #121212 (dark theme primary)
- Surface: #1E1E1E (elevated surfaces, cards)
- Preview Channel Accent: #FF6B35 (orange)
- Master Channel Accent: #4CAF50 (green)

**Text Colors:**
- Primary Text: #FFFFFF (high emphasis)
- Secondary Text: #B0B0B0 (medium emphasis)
- Disabled Text: #666666 (low emphasis)
- Code Syntax Colors:
  - Keywords: #569CD6 (blue)
  - Strings: #CE9178 (orange)
  - Numbers: #B5CEA8 (light green)
  - Comments: #6A9955 (green)
  - Functions: #DCDCAA (yellow)

**Accent & Feedback:**
- Success: #4CAF50
- Warning: #FFC107
- Error: #F44336
- Info: #2196F3

### Typography
- **Headers:** Roboto Bold, 24sp (screen titles), 18sp (section headers)
- **Body:** Roboto Regular, 16sp (primary text), 14sp (secondary text)
- **Code:** Fira Code or JetBrains Mono, 14sp (monospace for code editor)
- **Labels:** Roboto Medium, 12sp (all caps for button labels)

All text should have adequate contrast (minimum 4.5:1 for normal text, 3:1 for large text)

### Touch Targets & Spacing
- Minimum touch target: **48dp × 48dp** for all interactive elements
- Recommended for primary actions: **56dp × 56dp** (floating action buttons)
- Card elevation: 2dp (resting), 8dp (raised/focused)
- Spacing scale:
  - xs: 4dp (tight grouping)
  - sm: 8dp (related elements)
  - md: 16dp (default spacing between components)
  - lg: 24dp (section spacing)
  - xl: 32dp (major section breaks)

### Visual Feedback
- **Button Press States:**
  - Default: elevation 2dp
  - Pressed: elevation 8dp, scale 0.98
  - Disabled: opacity 0.38, no elevation
- **Code Editor:**
  - Active line highlight: rgba(255, 255, 255, 0.08)
  - Selection: rgba(255, 107, 53, 0.3) for Preview, rgba(76, 175, 80, 0.3) for Master
  - Cursor: 2dp wide, color matches channel accent
- **Slider:**
  - Track height: 4dp
  - Thumb diameter: 20dp
  - Active thumb: scale 1.2
  - Drop shadow on crossfader thumb: shadowOffset {width: 0, height: 2}, shadowOpacity 0.10, shadowRadius 2

### Component Specifications

#### AI Prompt Card
- Card container with 2dp elevation
- Padding: 16dp all sides
- Multi-line TextInput (minHeight: 48dp, maxHeight: 120dp)
- Channel selector chips (Preview/Master) - 32dp height, horizontal layout
- Generate button (48dp height, full width, primary color)
- Loading indicator replaces button during AI generation

#### Code Editor
- Dark background (#1E1E1E)
- Border: 2dp, color based on channel (orange/green)
- Line numbers in left gutter (32dp width, right-aligned)
- Syntax highlighting as per color palette
- Horizontal and vertical scrolling enabled
- Minimum height: 200dp (Simple Mode), flexible in DJ Mode

#### Quick Insert Patterns
- Horizontal ScrollView
- Each pattern card: 72dp × 72dp
- Card elevation: 2dp
- Icon at top (24dp), label below (12sp)
- Categories visually separated by 8dp margin
- Pattern options:
  - **Beats:** 4/4 Kick, Basic Beat, Hi-hat (icons: different drum symbols)
  - **Bass:** Sub Bass, Acid (icons: bass clef variations)
  - **Synth:** Pad, Arp (icons: waveform symbols)

#### Crossfader Control
- Container height: 80dp, full width
- Slider centered horizontally (max width: 300dp)
- Labels "PREVIEW" (left, orange) and "MASTER" (right, green) - 12sp caps
- Send to Master button below (48dp height, green #4CAF50)
- Visual indicator showing current mix ratio (text below slider: "50% / 50%")

#### Tutorial Panel (Simple Mode only)
- Collapsible accordion component
- Header: "Tutorial" text + chevron icon (48dp height)
- Content sections:
  - Playing Samples
  - Playing Notes
  - Rhythm & Timing
  - Effects
  - Layering
  - Modulation
- Each section has title (16sp bold) and code examples in mono font
- Smooth expand/collapse animation (300ms)

#### Floating Action Buttons
- Play/Stop toggle (primary): 56dp diameter, green when playing, gray when stopped
- Position: 16dp from bottom-right corner (above tab bar safe area)
- Icon: play triangle or stop square
- Elevation: 6dp
- Drop shadow: shadowOffset {width: 0, height: 2}, shadowOpacity 0.10, shadowRadius 2
- Press animation: scale to 0.92

### Interaction Patterns
- **Code Generation Flow:**
  1. User types prompt → 2. Selects channel (DJ Mode) → 3. Taps Generate → 4. Loading indicator → 5. Code appears in editor → 6. Success snackbar
- **Quick Insert:**
  1. User taps pattern card → 2. Card scales to 1.1 briefly → 3. Code appends to editor → 4. Editor scrolls to show new code
- **DJ Mode Crossfade:**
  1. User drags slider → 2. Real-time mix ratio updates → 3. Visual feedback on both channel cards (opacity changes based on mix)
- **Send to Master:**
  1. User taps button → 2. Confirmation dialog if Master has content → 3. Preview code copies to Master → 4. Success animation (green flash on Master border)

### Accessibility
- All interactive elements meet 48dp minimum touch target
- Text contrast meets WCAG AA standards (4.5:1)
- Screen reader labels for all buttons and controls
- Focus indicators for keyboard navigation (2dp outline, accent color)
- Volume controls have haptic feedback on adjustment
- Error messages read by screen reader automatically
- Tutorial content accessible via expandable sections (avoid information overload)

### Assets
**Critical Assets:**
- **Quick Insert Icons:** 7 unique pattern icons (drum kit, bass guitar, synthesizer variations)
  - Style: Line art, 24dp, white color, consistent stroke width
  - Format: Vector (SVG)
- **Tab Bar Icons:**
  - Simple Mode: Music note icon
  - DJ Mode: Crossfader/mixing console icon
  - Settings: Gear icon
  - All 24dp, unfilled style
- **No custom avatars needed** (no user profiles)
- **No background images** (solid dark theme throughout)

All icons should use Material Icons or Feather icons from @expo/vector-icons.