# Authentication Setup for Bestway Realty Application

## Overview

The application now uses separate authentication for different sections:

1. **Database Section**: Uses `DatabaseLoginModal` with database admin credentials
2. **Finance Section**: Uses `FinanceLoginModal` with finance admin credentials

## Credentials

### Database Admin Access

- **Username**: `Sheli2313`
- **Password**: `Homelife2025`
- **Session Storage Key**: `isAdmin`
- **Access**: Database section, Company Profile

### Finance Admin Access

- **Username**: `FinanceAdmin`
- **Password**: `Finance2025`
- **Session Storage Key**: `isFinanceAdmin`
- **Access**: Finance section and all finance-related components

## Components with Authentication

### Database Section

- `Database.jsx` - Checks for `isAdmin` session
- `CompanyInfo.jsx` - Accessed through database login

### Finance Section

- `Finance.jsx` - Checks for `isFinanceAdmin` session
- `ChartOfAccounts.jsx` - Checks for `isFinanceAdmin` session
- `TrialBalance.jsx` - Checks for `isFinanceAdmin` session
- All other finance components use `FinanceSidebar` which inherits authentication

## Session Management

- Database admin session: `sessionStorage.setItem("isAdmin", "true")`
- Finance admin session: `sessionStorage.setItem("isFinanceAdmin", "true")`
- Sessions are cleared on logout or failed login attempts
- Users are redirected to home page if they don't have proper authentication

## Security Notes

- Credentials are currently hardcoded for demo purposes
- In production, implement proper backend authentication
- Consider implementing session timeouts
- Add proper password hashing and secure storage

## Usage

1. **Accessing Database**: Click "Company Profile" on dashboard → Database login modal
2. **Accessing Finance**: Click "Finance" on dashboard → Finance login modal
3. **Switching Sections**: Each section requires its own login
4. **Logout**: Use the logout button in the navbar to clear all sessions
