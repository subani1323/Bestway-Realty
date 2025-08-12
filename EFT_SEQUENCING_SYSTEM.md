# EFT Sequencing System

This document explains the new EFT sequencing system implemented for the three payment pages in the Real Estate Application.

## Overview

The EFT system has been separated into three distinct modules, each with its own counter sequence to ensure proper numbering for different types of payments:

1. **Real Estate Trust Payments** - EFTs for trust account transactions
2. **Commission Trust Payments** - EFTs for commission-related transactions
3. **General Account Payments** - EFTs for A/P and general expenses

## EFT Models and Routes

### 1. Real Estate Trust EFT (`RealEstateTrustEFT.js`)

**Purpose**: Handles EFTs for Real Estate Trust Payments page

**Sequencing**: Starts from 1 for each form type

- **Commission Transfer Form** = EFT 1
- **Balance of Deposit Form** = EFT 2

**Routes**:

- `POST /api/real-estate-trust-eft/commission-transfer` - Creates EFT for commission transfers
- `POST /api/real-estate-trust-eft/balance-deposit` - Creates EFT for balance of deposit refunds
- `GET /api/real-estate-trust-eft/` - Get all Real Estate Trust EFTs
- `GET /api/real-estate-trust-eft/trade/:tradeId` - Get EFTs by trade ID
- `GET /api/real-estate-trust-eft/trade/:tradeId/with-efts` - Get trade with all EFTs

**Schema Fields**:

- `eftNumber` (Number, unique)
- `tradeId` (ObjectId, ref: Trade)
- `amount` (Number)
- `date` (Date)
- `recipient` (String)
- `type` (Enum: "CommissionTransfer", "BalanceOfDeposit")
- `description` (String)

### 2. Commission Trust EFT (`CommissionTrustEFT.js`)

**Purpose**: Handles EFTs for Commission Trust Payments page

**Sequencing**: Starts from 1 for each form type

- **Agent Commission Transfer Form** = EFT 1
- **Refund of Deposit Form** = EFT 2

**Routes**:

- `POST /api/commission-trust-eft/agent-commission` - Creates EFT for agent commission payments
- `POST /api/commission-trust-eft/refund-deposit` - Creates EFT for refund of deposit
- `GET /api/commission-trust-eft/` - Get all Commission Trust EFTs
- `GET /api/commission-trust-eft/trade/:tradeId` - Get EFTs by trade ID
- `GET /api/commission-trust-eft/agent/:agentId` - Get EFTs by agent ID
- `GET /api/commission-trust-eft/trade/:tradeId/with-efts` - Get trade with all EFTs

**Schema Fields**:

- `eftNumber` (Number, unique)
- `tradeId` (ObjectId, ref: Trade)
- `amount` (Number)
- `date` (Date)
- `recipient` (String)
- `type` (Enum: "AgentCommissionTransfer", "RefundOfDeposit")
- `agentId` (String)
- `agentName` (String)
- `description` (String)

### 3. General Account EFT (`GeneralAccountEFT.js`)

**Purpose**: Handles EFTs for General Account Payments (A/P) Expenses page

**Sequencing**: Starts from 1 for each form type

- **A/P Expense Form** = EFT 1
- **General Expense Form** = EFT 2

**Routes**:

- `POST /api/general-account-eft/ap-expense` - Creates EFT for A/P expenses
- `POST /api/general-account-eft/general-expense` - Creates EFT for general expenses
- `GET /api/general-account-eft/` - Get all General Account EFTs
- `GET /api/general-account-eft/vendor/:vendorId` - Get EFTs by vendor ID
- `GET /api/general-account-eft/category/:category` - Get EFTs by expense category
- `GET /api/general-account-eft/vendor/:vendorId/with-efts` - Get vendor with all EFTs

**Schema Fields**:

- `eftNumber` (Number, unique)
- `vendorId` (ObjectId, ref: Vendor, optional)
- `amount` (Number)
- `date` (Date)
- `recipient` (String)
- `type` (Enum: "APExpense", "GeneralExpense")
- `expenseCategory` (String)
- `description` (String)
- `invoiceNumber` (String)

## Database Relationships

### Trade Model Updates

The Trade model now includes references to EFT records:

```javascript
// EFT References
realEstateTrustEFTs: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "RealEstateTrustEFT"
}],
commissionTrustEFTs: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "CommissionTrustEFT"
}],
```

### Vendor Model Updates

The Vendor model now includes references to EFT records:

```javascript
// EFT References
generalAccountEFTs: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "GeneralAccountEFT"
}],
```

### FinanceTransaction Model Updates

The FinanceTransaction model has been expanded to include new EFT types:

```javascript
type: {
  type: String,
  required: true,
  enum: [
    "CommissionTransfer",
    "BalanceOfDeposit",
    "AgentCommissionPayment",
    "RefundOfDeposit",
    "APExpense",
    "GeneralExpense",
  ],
},
vendorId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Vendor",
},
expenseCategory: String,
description: String,
invoiceNumber: String,
```

## EFT Linking System

### Automatic Linking

When an EFT is created, it is automatically linked to its related form:

1. **Real Estate Trust EFTs** are linked to the Trade record
2. **Commission Trust EFTs** are linked to the Trade record
3. **General Account EFTs** are linked to the Vendor record (if vendorId is provided)

### API Endpoints for Linked Data

- `GET /api/trades/:id/with-efts` - Get trade with all related EFTs
- `GET /api/vendors/:id/with-efts` - Get vendor with all related EFTs

## Counter System

Each EFT type has its own counter collection:

1. **RealEstateTrustEFTCounter** - Counter for Real Estate Trust EFTs
2. **CommissionTrustEFTCounter** - Counter for Commission Trust EFTs
3. **GeneralAccountEFTCounter** - Counter for General Account EFTs

Each counter starts from 0 and increments by 1 for each new EFT created within that category.

## Frontend Integration

### Real Estate Trust Payments (`RealEstateTrustPayments.jsx`)

- Uses `/api/real-estate-trust-eft/commission-transfer` for Commission Transfer Form
- Uses `/api/real-estate-trust-eft/balance-deposit` for Balance of Deposit Form

### Commission Trust Payments (`CommissionTrustPayments.jsx`)

- Uses `/api/commission-trust-eft/agent-commission` for Agent Commission Transfer Form
- Uses `/api/commission-trust-eft/refund-deposit` for Refund of Deposit Form

### General Account Payments (`GeneralAccountPayments.jsx`)

- Uses `/api/general-account-eft/ap-expense` for A/P Expense Form
- Uses `/api/general-account-eft/general-expense` for General Expense Form

### EFT Management (`EFTManagement.jsx`)

- New component for viewing and managing all EFT records
- Displays EFTs grouped by trade or vendor
- Shows comprehensive EFT information with proper formatting

## Benefits

1. **Separate Sequencing**: Each page maintains its own EFT numbering sequence
2. **Clear Organization**: EFTs are categorized by their purpose and payment type
3. **Easy Tracking**: Each EFT type can be queried and managed independently
4. **Scalability**: New EFT types can be easily added without affecting existing sequences
5. **Audit Trail**: Clear separation makes it easier to audit different types of payments
6. **Data Relationships**: EFTs are properly linked to their source forms (trades/vendors)
7. **Comprehensive Management**: Centralized EFT management interface for all types

## Example EFT Numbers

- **Real Estate Trust**: EFT #1 (Commission Transfer), EFT #2 (Balance of Deposit)
- **Commission Trust**: EFT #1 (Agent Commission), EFT #2 (Refund of Deposit)
- **General Account**: EFT #1 (A/P Expense), EFT #2 (General Expense)

Each category maintains its own sequence, so there can be multiple EFT #1s across different categories without conflicts.

## Data Flow

1. **Form Submission** → EFT Creation → Database Storage → Trade/Vendor Linking
2. **Transaction Creation** → Chart of Accounts Update → Finance Transaction Log
3. **Receipt Generation** → EFT Receipt Display → User Confirmation

This creates a complete audit trail from form submission to final EFT receipt.
