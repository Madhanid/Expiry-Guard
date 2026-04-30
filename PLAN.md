# Plan: Smart Expiry Updates

## Task Analysis

The user wants to:
1. Remove Vercel logo (not found in code, but need to check branding)
2. Remove Export button from dashboard
3. Fix email to madjes2519@gmail.com with app password ahon yrkv ujob udtz
4. Add SMS alerts to phone number 6369031213
5. Show alerts properly in Alert section

## Information Gathered

### Current State:
- **Email Config**: Already configured in backend/config.py and backend/email_service.py with:
  - Email: madjes2519@gmail.com
  - App Password: ahon yrkv ujob udtz
  - SMTP: smtp.gmail.com:587

- **Export buttons**: Found in `components/dashboard-view.tsx` - Export CSV and PDF Report buttons

- **Alerts View**: `components/alerts-view.tsx` has Send Email Alert and Download Report buttons

- **SMS**: Currently simulated in `lib/notification-service.ts` but no real SMS implementation

## Plan

### 1. Remove Export buttons from Dashboard
- [ ] Edit `components/dashboard-view.tsx` - Remove Export CSV and PDF Report buttons from header

### 2. Update Alert View
- [ ] Edit `components/alerts-view.tsx` - Remove Download Report button
- [ ] Add SMS Alert button alongside Send Email Alert button

### 3. Add SMS Service
- [ ] Create/update SMS service in backend to send real SMS via Twilio
- [ ] Add SMS endpoint in backend API for sending SMS alerts
- [ ] Phone number to configure: 6369031213

### 4. Verify Email Configuration
- [ ] Ensure email is working with provided credentials
- [ ] Test email sending functionality

### 5. Alert Section Enhancement
- [ ] Ensure alerts display properly with both email and SMS notification options

## Files to Edit
1. `components/dashboard-view.tsx` - Remove export buttons
2. `components/alerts-view.tsx` - Add SMS button, remove download button
3. `backend/app.py` - Add SMS API endpoints
4. `backend/sms_service.py` - Create SMS service (new file)
5. `lib/notification-service.ts` - Add real SMS functionality

## Follow-up Steps
- Test email sending
- Test SMS sending
- Verify alerts display correctly
