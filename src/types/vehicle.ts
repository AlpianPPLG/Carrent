export type VehicleType = "SEDAN" | "SUV" | "MINIVAN" | "TRUCK" | "LUXURY";
export type VehicleStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";
export type Transmission = "MANUAL" | "AUTOMATIC";

export interface Vehicle {
  id: string;
  ownerId: string;
  name: string;
  type: VehicleType;
  capacity: number;
  transmission: Transmission;
  plate: string;
  chassis?: string | null;
  engine?: string | null;
  year: number;
  color?: string | null;
  pricePerDay: number;
  pricePerWeek?: number | null;
  pricePerMonth?: number | null;
  status: VehicleStatus;
  description?: string | null;
  features?: string[] | null;
  images?: string[] | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}
