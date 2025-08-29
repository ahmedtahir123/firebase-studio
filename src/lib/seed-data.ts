
import type { Customer, Breed, Location, Animal, Expense, Payment, AnimalType } from './types';
import { subMonths, formatISO } from 'date-fns';

// --- MOCK FARMERS ---
export const MOCK_FARMERS: Omit<Customer, 'id' | 'role' | 'created_date'>[] = [
    {
        full_name: 'Ahmed Shah',
        email: 'ahmed@shahfarms.com',
        phone_number: '0300-1111111',
        password: 'password123',
        type: 'farmer',
        farm_name: 'Shah Agro Farms',
        farm_location: 'Okara',
        monthly_rearing_fee: 20000,
    },
    {
        full_name: 'Bilal Butt',
        email: 'bilal@butt-cattle.com',
        phone_number: '0300-2222222',
        password: 'password123',
        type: 'farmer',
        farm_name: 'Butt Cattle Co.',
        farm_location: 'Sahiwal',
        monthly_rearing_fee: 25000,
    }
];

// --- MOCK LOCATIONS ---
export const MOCK_LOCATIONS = [
    { name: 'Main Barn', farmer_id: 'shah' },
    { name: 'Pen A', farmer_id: 'shah' },
    { name: 'Pasture 1', farmer_id: 'shah' },
    { name: 'Barn 1', farmer_id: 'butt' },
    { name: 'Barn 2', farmer_id: 'butt' },
    { name: 'Open Field', farmer_id: 'butt' },
];

// --- MOCK BREEDS ---
export const MOCK_BREEDS = [
    { name: 'Sahiwal', animal_type: 'cow' as AnimalType, farmer_id: 'shah' },
    { name: 'Cholistani', animal_type: 'cow' as AnimalType, farmer_id: 'shah' },
    { name: 'Beetal', animal_type: 'goat' as AnimalType, farmer_id: 'shah' },
    { name: 'Kajli', animal_type: 'sheep' as AnimalType, farmer_id: 'shah' },

    { name: 'Dhanni', animal_type: 'cow' as AnimalType, farmer_id: 'butt' },
    { name: 'Lohani', animal_type: 'cow' as AnimalType, farmer_id: 'butt' },
    { name: 'Barbari', animal_type: 'goat' as AnimalType, farmer_id: 'butt' },
    { name: 'Latti', animal_type: 'sheep' as AnimalType, farmer_id: 'butt' },
];

// --- MOCK CUSTOMERS ---
export const MOCK_CUSTOMERS = [
    { full_name: 'Sadiq Khan', email: 'sadiq.khan@example.com', phone_number: '0311-1234567', password: 'password123', type: 'customer' as const, farmer_id: 'shah' },
    { full_name: 'Fatima Ali', email: 'fatima.ali@example.com', phone_number: '0322-2345678', password: 'password123', type: 'customer' as const, farmer_id: 'shah' },
    { full_name: 'Usman Tariq', email: 'usman.tariq@example.com', phone_number: '0333-3456789', password: 'password123', type: 'customer' as const, farmer_id: 'shah' },
    { full_name: 'Aisha Jameel', email: 'aisha.jameel@example.com', phone_number: '0344-4567890', password: 'password123', type: 'customer' as const, farmer_id: 'shah' },
    { full_name: 'Zubair Ahmed', email: 'zubair.ahmed@example.com', phone_number: '0301-5678901', password: 'password123', type: 'customer' as const, farmer_id: 'shah' },

    { full_name: 'Haris Sohail', email: 'haris.sohail@example.com', phone_number: '0312-6789012', password: 'password123', type: 'customer' as const, farmer_id: 'butt' },
    { full_name: 'Iqra Asif', email: 'iqra.asif@example.com', phone_number: '0323-7890123', password: 'password123', type: 'customer' as const, farmer_id: 'butt' },
    { full_name: 'Kamran Malik', email: 'kamran.malik@example.com', phone_number: '0334-8901234', password: 'password123', type: 'customer' as const, farmer_id: 'butt' },
    { full_name: 'Nida Yasir', email: 'nida.yasir@example.com', phone_number: '0345-9012345', password: 'password123', type: 'customer' as const, farmer_id: 'butt' },
    { full_name: 'Faisal Qureshi', email: 'faisal.qureshi@example.com', phone_number: '0302-0123456', password: 'password123', type: 'customer' as const, farmer_id: 'butt' },
];

// --- MOCK ANIMALS ---
export const MOCK_ANIMALS = [
    // Shah Agro Farms
    { name: 'Raja', type: 'cow', breed: 'Sahiwal', age_months: 24, current_weight: 450, initial_weight: 150, owner_type: 'farmer', location: 'Main Barn', health_status: 'excellent', estimated_value: 350000, monthly_cost: 18000, for_sale: true, sale_price: 400000, is_breeding_stock: true, gender: 'male', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/raja/400/300'], initial_photos: ['https://picsum.photos/seed/raja-initial/400/300'] },
    { name: 'Sultana', type: 'cow', breed: 'Cholistani', age_months: 30, current_weight: 500, initial_weight: 200, owner_type: 'customer', owner_email: 'sadiq.khan@example.com', location: 'Pen A', health_status: 'good', estimated_value: 400000, monthly_cost: 20000, for_sale: false, is_breeding_stock: true, gender: 'female', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/sultana/400/300'], initial_photos: ['https://picsum.photos/seed/sultana-initial/400/300'] },
    { name: 'Sheru', type: 'goat', breed: 'Beetal', age_months: 12, current_weight: 60, initial_weight: 20, owner_type: 'farmer', location: 'Pen A', health_status: 'excellent', estimated_value: 75000, monthly_cost: 5000, for_sale: true, sale_price: 90000, is_breeding_stock: false, gender: 'male', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/sheru/400/300'], initial_photos: ['https://picsum.photos/seed/sheru-initial/400/300'] },
    { name: 'Moti', type: 'sheep', breed: 'Kajli', age_months: 18, current_weight: 70, initial_weight: 25, owner_type: 'customer', owner_email: 'fatima.ali@example.com', location: 'Pasture 1', health_status: 'good', estimated_value: 60000, monthly_cost: 4000, for_sale: false, is_breeding_stock: false, gender: 'male', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/moti/400/300'], initial_photos: ['https://picsum.photos/seed/moti-initial/400/300'] },
    //... add 6 more for shah
    { name: 'Badshah', type: 'cow', breed: 'Sahiwal', age_months: 28, current_weight: 480, initial_weight: 160, owner_type: 'farmer', location: 'Main Barn', health_status: 'good', estimated_value: 380000, monthly_cost: 18000, for_sale: true, sale_price: 420000, is_breeding_stock: false, gender: 'male', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/badshah/400/300'], initial_photos: ['https://picsum.photos/seed/badshah-initial/400/300'] },
    { name: 'Rani', type: 'cow', breed: 'Cholistani', age_months: 22, current_weight: 420, initial_weight: 140, owner_type: 'farmer', location: 'Pen A', health_status: 'excellent', estimated_value: 320000, monthly_cost: 17000, for_sale: false, is_breeding_stock: true, gender: 'female', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/rani/400/300'], initial_photos: ['https://picsum.photos/seed/rani-initial/400/300'] },
    { name: 'Chotu', type: 'goat', breed: 'Beetal', age_months: 10, current_weight: 55, initial_weight: 18, owner_type: 'customer', owner_email: 'usman.tariq@example.com', location: 'Pen A', health_status: 'excellent', estimated_value: 70000, monthly_cost: 4800, for_sale: false, is_breeding_stock: false, gender: 'male', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/chotu/400/300'], initial_photos: ['https://picsum.photos/seed/chotu-initial/400/300'] },
    { name: 'Lali', type: 'sheep', breed: 'Kajli', age_months: 15, current_weight: 65, initial_weight: 22, owner_type: 'farmer', location: 'Pasture 1', health_status: 'good', estimated_value: 55000, monthly_cost: 3800, for_sale: true, sale_price: 65000, is_breeding_stock: false, gender: 'female', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/lali/400/300'], initial_photos: ['https://picsum.photos/seed/lali-initial/400/300'] },
    { name: 'Shehzada', type: 'cow', breed: 'Sahiwal', age_months: 36, current_weight: 600, initial_weight: 250, owner_type: 'farmer', location: 'Main Barn', health_status: 'excellent', estimated_value: 550000, monthly_cost: 25000, for_sale: true, sale_price: 600000, is_breeding_stock: true, gender: 'male', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/shehzada/400/300'], initial_photos: ['https://picsum.photos/seed/shehzada-initial/400/300'] },
    { name: 'Pari', type: 'goat', breed: 'Beetal', age_months: 14, current_weight: 65, initial_weight: 25, owner_type: 'customer', owner_email: 'aisha.jameel@example.com', location: 'Pen A', health_status: 'excellent', estimated_value: 85000, monthly_cost: 6000, for_sale: false, is_breeding_stock: true, gender: 'female', farmer_id: 'shah', current_photos: ['https://picsum.photos/seed/pari/400/300'], initial_photos: ['https://picsum.photos/seed/pari-initial/400/300'] },

    // Butt Cattle Co.
    { name: 'Jumbo', type: 'cow', breed: 'Dhanni', age_months: 26, current_weight: 520, initial_weight: 180, owner_type: 'farmer', location: 'Barn 1', health_status: 'excellent', estimated_value: 420000, monthly_cost: 22000, for_sale: true, sale_price: 480000, is_breeding_stock: true, gender: 'male', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/jumbo/400/300'], initial_photos: ['https://picsum.photos/seed/jumbo-initial/400/300'] },
    { name: 'Bijli', type: 'cow', breed: 'Lohani', age_months: 32, current_weight: 480, initial_weight: 190, owner_type: 'customer', owner_email: 'haris.sohail@example.com', location: 'Barn 2', health_status: 'good', estimated_value: 380000, monthly_cost: 19000, for_sale: false, is_breeding_stock: true, gender: 'female', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/bijli/400/300'], initial_photos: ['https://picsum.photos/seed/bijli-initial/400/300'] },
    { name: 'Rambo', type: 'goat', breed: 'Barbari', age_months: 14, current_weight: 65, initial_weight: 22, owner_type: 'farmer', location: 'Open Field', health_status: 'excellent', estimated_value: 80000, monthly_cost: 5500, for_sale: true, sale_price: 95000, is_breeding_stock: false, gender: 'male', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/rambo/400/300'], initial_photos: ['https://picsum.photos/seed/rambo-initial/400/300'] },
    { name: 'Sweety', type: 'sheep', breed: 'Latti', age_months: 20, current_weight: 75, initial_weight: 30, owner_type: 'customer', owner_email: 'iqra.asif@example.com', location: 'Open Field', health_status: 'good', estimated_value: 65000, monthly_cost: 4500, for_sale: false, is_breeding_stock: false, gender: 'female', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/sweety/400/300'], initial_photos: ['https://picsum.photos/seed/sweety-initial/400/300'] },
    //... add 6 more for butt
    { name: 'Heera', type: 'cow', breed: 'Dhanni', age_months: 30, current_weight: 550, initial_weight: 200, owner_type: 'farmer', location: 'Barn 1', health_status: 'good', estimated_value: 450000, monthly_cost: 23000, for_sale: true, sale_price: 500000, is_breeding_stock: false, gender: 'male', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/heera/400/300'], initial_photos: ['https://picsum.photos/seed/heera-initial/400/300'] },
    { name: 'Gori', type: 'cow', breed: 'Lohani', age_months: 24, current_weight: 460, initial_weight: 180, owner_type: 'farmer', location: 'Barn 2', health_status: 'excellent', estimated_value: 360000, monthly_cost: 18500, for_sale: false, is_breeding_stock: true, gender: 'female', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/gori/400/300'], initial_photos: ['https://picsum.photos/seed/gori-initial/400/300'] },
    { name: 'Munna', type: 'goat', breed: 'Barbari', age_months: 11, current_weight: 58, initial_weight: 20, owner_type: 'customer', owner_email: 'kamran.malik@example.com', location: 'Open Field', health_status: 'excellent', estimated_value: 72000, monthly_cost: 5000, for_sale: false, is_breeding_stock: false, gender: 'male', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/munna/400/300'], initial_photos: ['https://picsum.photos/seed/munna-initial/400/300'] },
    { name: 'Pinky', type: 'sheep', breed: 'Latti', age_months: 16, current_weight: 70, initial_weight: 28, owner_type: 'farmer', location: 'Open Field', health_status: 'good', estimated_value: 62000, monthly_cost: 4200, for_sale: true, sale_price: 70000, is_breeding_stock: false, gender: 'female', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/pinky/400/300'], initial_photos: ['https://picsum.photos/seed/pinky-initial/400/300'] },
    { name: 'Fighter', type: 'cow', breed: 'Dhanni', age_months: 40, current_weight: 650, initial_weight: 280, owner_type: 'farmer', location: 'Barn 1', health_status: 'excellent', estimated_value: 600000, monthly_cost: 28000, for_sale: true, sale_price: 680000, is_breeding_stock: true, gender: 'male', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/fighter/400/300'], initial_photos: ['https://picsum.photos/seed/fighter-initial/400/300'] },
    { name: 'Gulabo', type: 'goat', breed: 'Barbari', age_months: 16, current_weight: 70, initial_weight: 30, owner_type: 'customer', owner_email: 'nida.yasir@example.com', location: 'Open Field', health_status: 'excellent', estimated_value: 90000, monthly_cost: 6500, for_sale: false, is_breeding_stock: true, gender: 'female', farmer_id: 'butt', current_photos: ['https://picsum.photos/seed/gulabo/400/300'], initial_photos: ['https://picsum.photos/seed/gulabo-initial/400/300'] },
];


// --- MOCK FINANCIALS ---
const now = new Date();
export const MOCK_EXPENSES = [
    // Shah Agro Farms
    { farmer_id: 'shah', category: 'feed', description: '50 bags of wheat bran', amount: 75000, expense_date: formatISO(subMonths(now, 1)) },
    { farmer_id: 'shah', category: 'medical_supplies', description: 'Vaccines for new arrivals', amount: 25000, expense_date: formatISO(subMonths(now, 2)) },
    { farmer_id: 'shah', category: 'labour', description: 'Salaries for March', amount: 120000, expense_date: formatISO(subMonths(now, 3)) },
    // Butt Cattle Co.
    { farmer_id: 'butt', category: 'feed', description: 'Bulk order of hay', amount: 90000, expense_date: formatISO(subMonths(now, 1)) },
    { farmer_id: 'butt', category: 'maintenance', description: 'Fence repairs for Barn 2', amount: 35000, expense_date: formatISO(subMonths(now, 2)) },
    { farmer_id: 'butt', category: 'utilities', description: 'Electricity bill for Q1', amount: 45000, expense_date: formatISO(subMonths(now, 3)) },
];

export const MOCK_PAYMENTS = [
    // Shah Agro Farms
    { farmer_id: 'shah', customer_email: 'sadiq.khan@example.com', amount: 20000, payment_type: 'monthly_rearing', payment_status: 'paid', due_date: formatISO(subMonths(now, 1)), notes: 'Rearing for Sultana - March' },
    { farmer_id: 'shah', customer_email: 'fatima.ali@example.com', amount: 4000, payment_type: 'monthly_rearing', payment_status: 'pending', due_date: formatISO(now), notes: 'Rearing for Moti - April' },
    // Butt Cattle Co.
    { farmer_id: 'butt', customer_email: 'haris.sohail@example.com', amount: 19000, payment_type: 'monthly_rearing', payment_status: 'paid', due_date: formatISO(subMonths(now, 1)), notes: 'Rearing for Bijli - March' },
    { farmer_id: 'butt', customer_email: 'iqra.asif@example.com', amount: 4500, payment_type: 'monthly_rearing', payment_status: 'overdue', due_date: formatISO(subMonths(now, 1)), notes: 'Rearing for Sweety - Feb' },
];
