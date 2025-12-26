import { CartItem } from '../types';

const TAX_RATE = 0.1; // 10% tax

export const calculateSubtotal = (items: CartItem[]): number => {
  return items.reduce((total, item) => total + item.product.price * item.quantity, 0);
};

export const calculateTax = (subtotal: number): number => {
  return subtotal * TAX_RATE;
};

export const calculateTotal = (subtotal: number, tax: number, discount: number): number => {
  return Math.max(0, subtotal + tax - discount);
};

export const validateCoupon = (code: string): number => {
  const coupons: Record<string, number> = {
    'SAVE10': 10,
    'SAVE20': 20,
    'WELCOME': 15,
    'FREESHIP': 5,
  };
  return coupons[code.toUpperCase()] || 0;
};


