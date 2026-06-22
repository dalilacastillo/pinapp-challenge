export interface Customer {
  id?: string;
  firstName: string;
  lastName: string;
  age: number;
  birthDate: string;
  createdAt?: Date;
  updatedAt?: any;
  updatedBy?: string;
}