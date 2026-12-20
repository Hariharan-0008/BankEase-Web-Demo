# BankEase — Bank Management System (Web Demo)

A polished, responsive browser-based demonstration of the BankEase Bank Management System. This separate frontend project presents core banking workflows through a modern dashboard using HTML, CSS and vanilla JavaScript.

> **Important:** This is an educational UI demonstration. It does not execute, connect to, or replace the original Java console application. All balances and transactions are simulated and stored locally in the visitor's browser.

## Project overview

BankEase Web Demo brings the account and transaction concepts from the original Java project into an interactive browser interface. Visitors can explore seeded demo accounts, create new accounts, deposit and withdraw simulated funds, transfer between accounts, review transaction history and view basic analytics.

## Features

- Dashboard with total balance, account counts, recent activity and monthly movement.
- Savings and Current account creation with unique generated account numbers and validation.
- Account list with search, type filtering and detailed account profiles.
- Simulated deposits and withdrawals with balance checks.
- Transfers between existing accounts, recorded on both accounts and validated before balances change.
- Transaction history with search, type filtering and newest-first ordering.
- Analytics for deposit, withdrawal and transfer totals, monthly activity and account distribution.
- LocalStorage persistence and a confirmed reset-to-sample-data action.
- Responsive desktop, tablet and mobile layouts.
- No backend, database, external banking API or account credentials required.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript (ES modules)
- Browser LocalStorage
- Native Canvas API for lightweight charts

## Folder structure

```text
BankEase-Web-Demo/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── data.js
│   ├── accounts.js
│   ├── transactions.js
│   └── analytics.js
└── assets/
    └── (reserved for optional project assets)
```

## Run locally

1. Download or clone this repository.
2. Open the `BankEase-Web-Demo` folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and select **Open with Live Server**.
5. The demo opens in your browser with sample accounts and transactions already loaded.

The project uses JavaScript ES modules, so launch it through a local web server rather than opening `index.html` directly with a `file://` URL.

## Demo functionality

On first launch, BankEase creates sample accounts and activity in LocalStorage. Changes made during the demo persist in that browser. Use **Reset demo data** in the sidebar to restore the original sample workspace. Resetting replaces the current demo data in that browser.

All operations use INR display formatting and are simulations only. No real money is moved.

## GitHub Pages deployment

1. Push the contents of this folder to a GitHub repository.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch containing `index.html` (usually `main`) and the repository root (`/`).
5. Save and wait for GitHub Pages to publish the site.

This is a static site and does not require a build step or server-side configuration. The live URL will be provided by GitHub after deployment; it is intentionally not pre-filled here.

## Screenshots

Add screenshots after deployment or capture them locally:

- `screenshots/dashboard.png` — dashboard overview
- `screenshots/accounts.png` — account list
- `screenshots/transactions.png` — transaction history
- `screenshots/analytics.png` — analytics view

## Original Java project

The original Java console-based BankEase project is maintained separately:

[BankEase — Bank Management System (Java)](https://github.com/Hariharan-0008/BankEase-Bank-Management-System)

This web demo is a separate frontend representation of the banking operations and OOP project concepts. It does not run or integrate with the Java source code.

## Educational demonstration disclaimer

BankEase Web Demo is not a real banking service and is not intended for production use. Do not enter real credentials, personal banking details or sensitive information. Demo data is stored in browser LocalStorage and is not protected like data in a production banking system.


## Visual identity

BankEase uses a warm luxury-fintech direction: warm ivory surfaces, deep forest-green navigation, muted emerald financial indicators, champagne-gold details, charcoal typography and editorial Playfair Display headings. The interface includes responsive layouts, restrained transitions and reduced-motion support.

## Run locally

Open this folder in VS Code and launch `index.html` with Live Server, or serve the folder with any static file server. No backend or build step is required.

## Deployment

The project is static and can be published with GitHub Pages. In the repository settings, select the branch and root folder containing `index.html`.
