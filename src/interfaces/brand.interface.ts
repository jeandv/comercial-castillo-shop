export interface Brand {
  id: string;
  name: string;
  logoUrl: string;
  order: number;
  isActive: boolean;
  createdAt?: Date | string;
}
