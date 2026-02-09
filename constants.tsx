
import React from 'react';
import { Currency } from './types';

export const CURRENCIES: Currency[] = [
  { code: 'XAF', name: 'Franc CFA', symbol: 'FCFA', flag: '🇨🇲', rateToXAF: 1 },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', flag: '🇳🇬', rateToXAF: 0.41 },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', flag: '🇰🇪', rateToXAF: 4.58 },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵', flag: '🇬🇭', rateToXAF: 42.1 },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: '🇿🇦', rateToXAF: 34.2 },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'E£', flag: '🇪🇬', rateToXAF: 12.5 },
  { code: 'RWF', name: 'Rwandan Franc', symbol: 'RF', flag: '🇷🇼', rateToXAF: 0.48 },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸', rateToXAF: 605.5 },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧', rateToXAF: 765.2 },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺', rateToXAF: 655.95 },
];

export const INCOME_CATEGORIES = [
  'Tithes',
  'Offerings',
  'Donations',
  'Project Contributions',
  'Harvest Thanksgiving',
  'Building Fund',
  'Welfare Fund',
  'Others'
];

export const EXPENSE_CATEGORIES = [
  'Salaries & Allowances',
  'Utilities (Power/Water)',
  'Maintenance & Repairs',
  'Charity & Outreach',
  'Liturgical Supplies',
  'Events & Programs',
  'Administrative Costs',
  'Project Spending',
  'Others'
];

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

export const COLORS = {
  primary: '#312e81', // Indigo 900
  secondary: '#065f46', // Emerald 800
  accent: '#b45309', // Amber 700
  background: '#f8fafc', // Slate 50
  text: '#0f172a', // Slate 900
};
