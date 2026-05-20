import { User } from "./user";
import { Vehicle } from "./vehicle";

export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
export type PaymentMethod = "CARD" | "TRANSFER" | "EWALLET" | "OTHER";

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: PaymentMethod;
  provider?: string | null;
  transactionId?: string | null;
  status: PaymentStatus;
  reference?: string | null;
  failureReason?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  paidAt?: string | Date | null;
}

export interface Review {
  id: string;
  bookingId: string;
  reviewerId: string;
  vehicleId: string;
  ownerId: string;
  rating: number;
  comment?: string | null;
  cleanliness?: number | null;
  condition?: number | null;
  communication?: number | null;
  punctuality?: number | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  reviewer?: User;
}

export interface Booking {
  id: string;
  customerId: string;
  vehicleId: string;
  startDate: string | Date;
  endDate: string | Date;
  pickupLocation?: string | null;
  dropoffLocation?: string | null;
  driverId?: string | null;
  totalPrice: number;
  insuranceAmount: number;
  addOnsCost: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes?: string | null;
  cancellationReason?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  cancelledAt?: string | Date | null;

  customer?: User;
  vehicle?: Vehicle;
  payment?: Payment | null;
  review?: Review | null;
}
