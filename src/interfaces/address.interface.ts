export type ShippingMethodType = 'DELIVERY' | 'PICKUP' | 'MRW_OFFICE';

export interface Address {
  firstName: string;
  lastName: string;
  address: string;
  address2?: string;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
  mrwOffice?: number;
  cedula?: string;
  shippingMethod?: ShippingMethodType;
  lat?: number;
  lng?: number;
}
