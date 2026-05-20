export type UserRole = "CUSTOMER" | "OWNER" | "ADMIN" | "DRIVER";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string | null;
  verified: boolean;
  avatar?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  zipCode?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}
