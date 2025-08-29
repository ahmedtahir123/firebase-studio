


export type AnimalType = 'goat' | 'cow' | 'camel' | 'sheep';
export type OwnershipType = 'farmer_owned' | 'customer_owned';
export type HealthStatus = 'excellent' | 'good' | 'fair' | 'needs_attention';
export type Gender = 'male' | 'female';
export type UserRole = 'super_admin' | 'farmer' | 'customer';


export interface Location {
    id: string;
    name: string;
    farmer_id: string;
}

export interface Breed {
    id: string;
    name: string;
    animal_type: AnimalType;
    farmer_id: string;
}

export interface Animal {
  id: string;
  name: string;
  type: AnimalType;
  breed: string; // This will now be a display name, the ID is stored in breed_id
  breed_id: string;
  age_months: number;
  current_weight: number;
  initial_weight: number;
  owner_id: string; 
  owner_type: 'farmer' | 'customer';
  farmer_id: string; // To scope animal to a farmer
  location_id: string;
  health_status: HealthStatus;
  vaccinations: string;
  current_photos: string[];
  initial_photos: string[];
  estimated_value: number;
  monthly_cost?: number;
  for_sale: boolean;
  sale_price?: number;
  location: string; // This will now be a display name
  feeding_notes: string;
  is_breeding_stock: boolean;
  gender: Gender;
  parent_male_id?: string;
  parent_female_id?: string;
  lineage_notes: string;
  created_date: string;
  updated_date: string;
  created_by: string;
}

export interface AnimalWithOwner extends Animal {
  owner_name: string;
  location_name: string;
}

export interface AnimalForSale extends Animal {
  seller_name: string;
  farm_location: string;
  seller_phone: string;
}


export interface WeightRecord {
  id: string;
  animal_id: string;
  weight: number;
  date_recorded: string;
  notes: string;
  photos: string[];
}

export type PaymentType = 'monthly_rearing' | 'medical_expense' | 'feed_cost' | 'final_payment';
export type PaymentStatus = 'pending' | 'paid' | 'overdue';

export interface Payment {
  id: string;
  animal_id?: string;
  customer_id?: string; 
  farmer_id: string;
  amount: number;
  payment_type: PaymentType;
  payment_status: PaymentStatus;
  due_date: string; // ISO String
  paid_date?: string; // ISO String
  notes: string;
}

export interface PaymentWithNames extends Payment {
    animal_name?: string;
    customer_name?: string;
    farmer_name?: string;
}

export type BreedingEventType = 'mating' | 'pregnancy_confirmed' | 'birth';

export interface BreedingEvent {
  id: string;
  male_animal_id: string;
  female_animal_id: string;
  farmer_id: string;
  event_type: BreedingEventType;
  event_date: string;
  expected_due_date?: string;
  offspring_count?: number;
  offspring_ids?: string[];
  notes: string;
}

export interface BreedingEventWithAnimalNames extends BreedingEvent {
    male_name: string;
    female_name: string;
}

export type ExpenseCategory = 'feed' | 'labour' | 'utilities' | 'medical_supplies' | 'maintenance' | 'other';

export interface Expense {
  id: string;
  farmer_id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expense_date: string; // Storing as ISO string
  receipt_url?: string;
}

export type UserType = 'farmer' | 'customer';

export interface Customer {
  id:string;
  full_name: string;
  email: string;
  phone_number: string;
  password?: string;
  type: UserType;
  farmer_id?: string; // Link customer to a farmer
  farm_name?: string;
  farm_location?: string;
  monthly_rearing_fee?: number;
  created_date: string;
  role: UserRole; // Role for app access
}

export interface CustomerWithFarmer extends Customer {
    farmer_name: string;
}

export interface FarmerWithCounts extends Customer {
    animal_count: number;
    customer_count: number;
}

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
}
