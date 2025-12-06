const isProduction = process.env.NODE_ENV === 'production';

const envApi = (process.env.REACT_APP_API_BASE_URL || '').trim();

// API base URL
// Prefer REACT_APP_API_BASE_URL when provided; otherwise:
// - In production, use dedicated API domain
// - In development, default to localhost:4000
export const API_BASE_URL = envApi
  ? envApi
  : (isProduction
    ? 'https://api.bengalikart.in/api'
    : 'http://localhost:4000/api');

// Currency and cart defaults
export const CURRENCY = '₹';
export const TAX_RATE = 0.18;
export const SHIPPING_COST = 50;
export const FREE_SHIPPING_THRESHOLD = 999;

// India states and union territories (for address dropdowns)
export const IN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry'
];

// Indian PIN code validation regex (6 digits, cannot start with 0)
export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
