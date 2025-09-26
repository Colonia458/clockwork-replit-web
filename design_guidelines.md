# Clockwork App Design Guidelines

## Design Approach
**Selected Approach**: Material Design 3 with custom science-lab aesthetic adaptation
**Justification**: The user explicitly requested Material 3 expressive styling with a specific science-lab aesthetic featuring white surfaces, black text, and purple/lavender accents.

## Core Design Elements

### A. Color Palette
**Light Mode Primary**:
- Background: 0 0% 100% (pure white surfaces)
- Primary text: 0 0% 0% (black for high readability)
- Primary accent: 270 50% 65% (soft lavender purple)
- Secondary accent: 285 45% 70% (lighter purple variant)
- Success (completed tasks): 120 60% 50% (green)
- Warning (due tasks): 45 90% 60% (yellow)
- Error (overdue): 0 70% 55% (red)

**Dark Mode**: Maintain same hue relationships with adjusted lightness for accessibility

### B. Typography
- **Body text**: Roboto Flex (all general content)
- **Time/numeric displays**: Roboto Mono (timers, durations, dates)
- **Headers**: Archivo Black (section titles, card headers)
- **Hierarchy**: Use font weight and size variation within families

### C. Layout System
**Spacing**: Use Tailwind units of 2, 4, 8, 12, 16 for consistent rhythm
- Small gaps: p-2, m-2
- Medium spacing: p-4, m-4, gap-4
- Large sections: p-8, m-8
- Extra large containers: p-12, p-16

### D. Component Library

**Navigation**:
- Bottom navigation bar with 5 tabs (Home, Tasks, Reminders, Data, Stats)
- Top banner with greeting text and user avatar (top-right)
- Material 3 rounded corners and soft shadows throughout

**Task Cards**:
- Rounded corners with soft drop shadows
- Image placeholder/upload area as prominent visual element
- Clean typography hierarchy for task name, duration, due date
- Subtle color coding for priority and status
- Export-to-JPG capability integrated into card actions

**Onboarding Flow**:
- Step-by-step question format (not traditional forms)
- Preset answer buttons with rounded pill styling
- "Add custom" options for flexibility
- Preview card before final save

**Timer Interface**:
- Music player-inspired layout
- Large circular progress indicator
- Image as "album art" prominent display
- Clean pause/resume/done button styling

**Calendar Component**:
- Mini month view for Home dashboard
- Color-coded day indicators (green/yellow/red circles)
- Clean grid layout with clear day boundaries

### E. Animations
Use sparingly - only for:
- Subtle card addition animations when saving new tasks
- Smooth transitions between onboarding steps
- Timer progress updates
- No decorative or excessive animations

## Images
**Task Card Images**: Each task card features a user-uploaded image prominently displayed, functioning as visual identification for tasks. Images should be contained within rounded containers matching the card styling.

**No Hero Image**: This is a utility-focused productivity app without marketing landing pages, so no large hero images are needed.

## Key UX Principles
- **Offline-first**: All functionality works without internet
- **Quick access**: Bottom navigation for primary functions
- **Visual hierarchy**: Important information (due dates, priorities) clearly emphasized
- **Consistent interaction**: All cards, buttons, and interactive elements follow Material 3 patterns
- **Accessibility**: Large tap targets, high contrast, readable fonts throughout