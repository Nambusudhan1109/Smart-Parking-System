export enum SpotType {
  STANDARD = 'Standard',
  COMPACT = 'Compact',
  DISABLED = 'Disabled',
  EV = 'EV Charging'
}

export enum SpotStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  MAINTENANCE = 'maintenance'
}

export interface ParkingLocation {
  id: string;
  name: string;
  address: string;
  hourlyRate: number;
  totalSpots: number;
}

export interface ParkingSpot {
  id: string;
  label: string;
  type: SpotType;
  status: SpotStatus;
  floor: number;
  bookedBy?: string;
  bookedAt?: number;
}

export interface BookingRequest {
  spotId: string;
  locationId: string;
  userName: string;
  licensePlate: string;
  durationHours: number;
  totalAmount: number;
}

export interface Transaction extends BookingRequest {
  transactionId: string;
  timestamp: number;
  status: 'SUCCESS' | 'FAILED';
  paymentMethod: 'UPI' | 'CARD';
}

export interface AIRecommendation {
  spotId: string;
  reason: string;
}

export interface Stats {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
  revenue: number;
}

export interface PaymentReceipt {
  receiptId: string;
  transactionId: string;
  amount: number;
  timestamp: string;
  paymentMethod: string;
  parkingDetails: {
    location: string;
    spotId: string;
    duration: number;
    rate: number;
  };
  customerInfo: {
    name: string;
    email: string;
    phone: string;
  };
}