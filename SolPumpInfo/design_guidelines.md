# Design Guidelines: PvP Solana Casino Platform

## Design Approach

**Reference-Based Hybrid**: Drawing from crypto gaming platforms (Stake, Rollbit, solpump.io) combined with Replit's dark blue aesthetic. Focus on trust, clarity, and gaming excitement while maintaining professional crypto application standards.

**Core Theme**: Dark blue foundation inspired by Replit's current interface with subtle cyan/electric blue accents for gaming elements and CTAs.

## Typography System

**Font Stack**: 
- Primary: 'Inter' or 'DM Sans' via Google Fonts for UI elements
- Monospace: 'JetBrains Mono' for wallet addresses, transaction hashes, and SOL amounts

**Hierarchy**:
- Hero/Page titles: text-4xl to text-5xl, font-bold
- Section headers: text-2xl to text-3xl, font-semibold  
- Game titles/stats: text-xl, font-medium
- Body text: text-base, font-normal
- Small text (timestamps, fees): text-sm, text-xs
- Wallet addresses/hashes: text-sm, font-mono, tracking-tight

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, and 16 for consistent rhythm (p-4, m-8, gap-6, etc.)

**Page Structure**:
- Fixed top navigation bar (h-16) with wallet connection
- Sidebar navigation (w-64) for game selection - collapsible on mobile
- Main content area with max-w-7xl container
- Grid-based game lobby using grid-cols-1 md:grid-cols-2 lg:grid-cols-3

## Component Library

### Navigation
**Top Bar**:
- Logo/brand left-aligned
- Wallet balance display (center or right)
- Connect Wallet button (prominent, glowing effect)
- User profile dropdown when connected
- Height: h-16 with px-6 padding

**Sidebar**:
- Game icons with labels (Coinflip, Dice Duel, RPS, High-Low)
- Active game indicator (border accent)
- Stats summary section
- Transaction history link
- Provably Fair verification link

### Game Lobby Cards
- Card-based design with rounded-xl borders
- Display: Bet amount, Player 1 info, Game type, Join button
- Hover state: subtle lift effect (transform)
- Badge system for game status (Waiting, In Progress, Completed)
- Grid layout: 3 columns desktop, 2 tablet, 1 mobile

### Game Interface
**Centered Game Stage**:
- Large game visualization area (e.g., coin flip animation, dice roll, card display)
- Player avatars/wallets on opposing sides
- Bet amount prominently displayed at top
- Timer/countdown for turns
- Action buttons below game stage (lg size, full width on mobile)
- Real-time status messages

**Game Stats Panel** (sidebar or below game):
- Current pot size
- House fee breakdown
- Provably fair seed display
- Game history

### Wallet Integration
**Connection Flow**:
- Large modal (max-w-md) with wallet options
- Icon grid for Phantom, Solflare, etc.
- Each option: icon + name, hover scale effect
- Connection status indicator

**Transaction Elements**:
- Transaction cards showing: amount, timestamp, game type, outcome, explorer link
- SOL amounts in monospace font
- Win/loss color coding (green/red indicators)
- Explorer link icons (external link)

### Forms & Inputs
- Input fields with dark backgrounds, lighter borders
- Bet amount inputs: large, center-aligned text with SOL suffix
- Slider controls for bet amounts with visible markers
- Clear validation states
- Disabled states for insufficient balance

### Trust Elements
- Provably fair verification panel with seed display
- Transaction hash links to Solana explorer
- Live player count indicator
- Recent winners ticker (optional scrolling banner)

## Animations

**Minimal, Purposeful**:
- Coin flip: CSS flip animation (1-2 seconds)
- Dice roll: 3D rotation effect
- Card reveal: slide and fade
- Connection success: brief confetti or success indicator
- Payout: smooth number increment animation
- No background animations or distracting effects

## Images

**Hero Section** (Landing/Home):
- Large hero image showing stylized crypto gaming scene (coins, digital elements, neon aesthetics)
- Image dimensions: Full width, 60vh height
- Overlay gradient for text readability
- CTA buttons with blurred backgrounds overlaid on image

**Game Icons**:
- Use Font Awesome or Heroicons for game type indicators
- Coinflip: coin icon
- Dice: dice icon  
- RPS: hand icons
- Cards: playing card icon

**No images needed for**: Game lobby, transaction history, wallet connection flows

## Responsive Behavior

**Desktop (lg+)**:
- Sidebar + main content side-by-side
- 3-column game lobby grid
- Game interface with side panels

**Tablet (md)**:
- Collapsible sidebar (hamburger menu)
- 2-column game lobby grid
- Stacked game panels

**Mobile (base)**:
- Bottom navigation bar for games
- Single column everything
- Full-width game interface
- Collapsible stats panels

## Accessibility

- ARIA labels for wallet connection states
- Keyboard navigation for game lobby
- Screen reader announcements for game outcomes
- Focus indicators on all interactive elements
- Sufficient contrast ratios despite dark theme
- Form labels always visible

## Key Design Principles

1. **Trust First**: Clear transaction details, provably fair indicators, direct blockchain links
2. **Gaming Excitement**: Bold typography for wins, satisfying animations, real-time updates
3. **Information Clarity**: Monospace for addresses/amounts, clear bet amounts, visible fees
4. **Responsive Gaming**: Mobile-optimized game interfaces, touch-friendly controls
5. **Professional Crypto Aesthetic**: Dark blue foundation, cyan accents, avoid garish gambling visuals