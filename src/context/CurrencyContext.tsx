'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  position: 'prefix' | 'suffix';
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', position: 'prefix' },
  { code: 'EUR', name: 'Euro', symbol: '€', position: 'suffix' },
  { code: 'DZD', name: 'Algerian Dinar', symbol: 'DZD', position: 'suffix' },
  { code: 'GBP', name: 'British Pound', symbol: '£', position: 'prefix' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', position: 'prefix' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', position: 'prefix' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR', position: 'suffix' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', position: 'suffix' },
];

interface CurrencyContextType {
  currency: CurrencyOption;
  setCurrencyCode: (code: string) => void;
  formatCurrency: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: CURRENCIES[0],
  setCurrencyCode: () => {},
  formatCurrency: (amount: number) => `$${amount.toFixed(2)}`,
});

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<CurrencyOption>(CURRENCIES[0]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cadence_currency');
      if (saved) {
        const found = CURRENCIES.find((c) => c.code === saved);
        if (found) setCurrency(found);
      }
    } catch (e) {}
  }, []);

  const setCurrencyCode = (code: string) => {
    const found = CURRENCIES.find((c) => c.code === code);
    if (found) {
      setCurrency(found);
      try {
        localStorage.setItem('cadence_currency', found.code);
      } catch (e) {}
    }
  };

  const formatCurrency = (amount: number): string => {
    const num = isNaN(amount) ? 0 : amount;
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    if (currency.position === 'prefix') {
      return `${currency.symbol}${formatted}`;
    }
    return `${formatted} ${currency.symbol}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrencyCode, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);

