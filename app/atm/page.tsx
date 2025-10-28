import type { Metadata } from "next"
import { ATMApp } from "@/components/atm/atm-app"

export const metadata: Metadata = {
  title: "VIGNAN'S UNIVERSITY | ATM Simulation",
  description: "A simple ATM simulation: PIN auth, balance, deposit, withdraw, and transaction history.",
}

export default function ATMPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold text-balance">VIGNAN&apos;S UNIVERSITY — ATM Simulation</h1>
        <p className="text-muted-foreground mt-2">
          Securely simulate PIN login, check balance, deposit and withdraw funds, and view your transaction history.
        </p>
      </header>
      <ATMApp />
    </main>
  )
}
// }

// // 1. Enhanced Account Security
// interface SecurityFeatures {
//     twoFactorAuth: boolean;
//     lastLogin: Date;
//     deviceId: string;
//     sessionTimeout: number;
// }

// // 2. Transaction Limits
// interface TransactionLimits {
//     dailyWithdrawalLimit: number;
//     perTransactionLimit: number;
//     minimumBalance: number;
// }

// // 3. Enhanced Transaction Types
// type TransactionType = 
//     | 'withdrawal'
//     | 'deposit'
//     | 'transfer'
//     | 'bill_payment'
//     | 'balance_inquiry';

// // 4. Receipt Generation
// interface Receipt {
//     transactionId: string;
//     timestamp: Date;
//     type: TransactionType;
//     amount: number;
//     balanceAfter: number;
//     location: string;
//     atmId: string;
// }

// // 5. User Account Details
// interface UserAccount {
//     accountNumber: string;
//     accountType: 'savings' | 'checking';
//     cardNumber: string;
//     pin: string;
//     balance: number;
//     name: string;
// }









import React from 'react';

const Paga = () => {
  return (
    <div>
      <h1>Paga Page</h1>
      <p>This is the Paga page</p>
    </div>
  );
};
