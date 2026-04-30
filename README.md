# SmartExpiry: Premium AI Inventory Management

SmartExpiry is an industrial-grade expiry management system featuring a **Three.js** particle-driven interface, **Scikit-Learn** powered waste forecasting, and daily automated SMTP reporting.

## Key Features
- **AI Insights Engine**: Uses regression models to predict wastage risk.
- **Dynamic 3D Background**: Interactive rose-colored particles (#fda4af).
- **QR/Barcode Scanner**: Mobile-responsive scanner integrated via `html5-qrcode`.
- **Daily SMTP Alerts**: Automated emails sent via Gmail API for any items nearing expiry.
- **Sector Views**: Specialized logic for Medical, Supermarket, and Industrial goods.

## Prerequisites
- Docker & Docker Compose
- A modern web browser with camera access (for the scanner)

## Quick Start (Recommended)
1. **Environment Setup**:
    - Copy `.env.example` to `.env.local`
    - Set `MAIL_USERNAME` to your Gmail and `MAIL_PASSWORD` to a Gmail App Password (https://myaccount.google.com/apppasswords)
2.  **Launch with Docker**:
    