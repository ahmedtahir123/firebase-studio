import type { AnimalType, HealthStatus, OwnershipType, Gender, PaymentStatus, PaymentType, ExpenseCategory, BreedingEventType, UserRole } from './types';

export const ANIMAL_TYPES: AnimalType[] = ['cow', 'goat', 'sheep', 'camel'];
export const OWNERSHIP_TYPES: OwnershipType[] = ['farmer_owned', 'customer_owned'];
export const HEALTH_STATUSES: HealthStatus[] = ['excellent', 'good', 'fair', 'needs_attention'];
export const GENDERS: Gender[] = ['male', 'female'];

export const PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'paid', 'overdue'];
export const PAYMENT_TYPES: PaymentType[] = ['monthly_rearing', 'medical_expense', 'feed_cost', 'final_payment'];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['feed', 'labour', 'utilities', 'medical_supplies', 'maintenance', 'other'];

export const BREEDING_EVENT_TYPES: BreedingEventType[] = ['mating', 'pregnancy_confirmed', 'birth'];

// Mock user for demonstration. In a real app, this would come from an auth provider.
export const MOCK_ADMIN_USER = {
  id: 'user-super-admin-01',
  full_name: 'Super Admin',
  email: 'superadmin@baqramandi.com',
  role: 'super_admin' as const,
};

export const MOCK_CUSTOMER_USER = {
  id: 'user-customer-01',
  full_name: 'Sadiq Khan',
  email: 'sadiq.khan@example.com',
  role: 'customer' as const,
};
