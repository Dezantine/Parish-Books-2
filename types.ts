
export enum UserRole {
  ADMIN = 'ADMIN',
  FINANCE_STAFF = 'FINANCE_STAFF',
  AUDITOR = 'AUDITOR',
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum DayType {
  SUNDAY = 'SUNDAY',
  WEEKDAY = 'WEEKDAY',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  rateToXAF: number; // Conversion rate relative to XAF
}

export interface Organization {
  name: string;
  location: string;
  denomination?: string;
}

export interface Milestone {
  id: string;
  description: string;
  isCompleted: boolean;
}

export interface Project {
  id: string;
  name: string;
  budgetGoal: number;
  totalRaised: number;
  totalExpended: number;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  milestones: Milestone[];
}

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  category: string;
  amount: number;
  description?: string;
  giverName?: string;
  dayType?: DayType;
  weekday?: string;
  projectId?: string;
  receiptUrl?: string;
}

export interface AuthState {
  user: {
    name: string;
    role: UserRole;
  } | null;
  org: Organization | null;
  activeCurrency: Currency;
}
