  # VALUE INSIGHTS AND CONTROL (VIC)

A **fully local** personal finance tracking mobile app built with React Native (Expo).

## Architecture

This app is **100% local-first** - all data is stored on device using SQLite with no backend required.

## Project Structure

```
expenses/
├── mobile/            # Mobile app (React Native + Expo)
│   ├── app/           # Screens and navigation
│   ├── services/      # Local data services
│   ├── lib/           # SQLite DB and notifications
│   └── package.json   # Dependencies
├── backend/           # ⚠️ DEPRECATED - No longer used
├── frontend/          # ⚠️ DEPRECATED - No longer used
└── README.md          # This file
```

## Features

- 📊 **Transaction Tracking** - Record income and expenses locally
- ⏰ **Smart Reminders** - Local notifications with customizable alert types (notification or alarm)
- 📈 **Analytics & Reports** - Visual charts for expense tracking
- 💾 **100% Offline** - No internet required, all data stored locally
- 📱 **Cross-Platform** - Works on iOS, Android, and Web

## Getting Started

Navigate to the mobile directory:

```bash
cd mobile
npm install
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your device

## Technology Stack

- **React Native** with Expo v54
- **SQLite** (expo-sqlite) for local database
- **Expo Notifications** for local push notifications
- **React Native SVG** for charts
- **TypeScript** for type safety

## Key Services

All services are local-only:
- `transactions.ts` - SQLite CRUD for transactions
- `reminders.ts` - SQLite + local notifications
- `analytics.ts` - Local analytics calculations
- `pdf.ts` - PDF export using expo-print
