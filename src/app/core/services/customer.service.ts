import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';
import { Customer } from 'src/app/models/customer.model';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  constructor(private firestore: AngularFirestore) {}

  getCustomers(): Observable<Customer[]> {
    return this.firestore
      .collection<Customer>('customers')
      .valueChanges({ idField: 'id' });
  }

  addCustomer(customer: Customer) {
    return this.firestore.collection('customers').add({
      ...customer,
      createdAt: new Date()
    });
  }

  updateCustomer(customerId: string, customer: Partial<Customer>) {
  return this.firestore
    .collection('customers')
    .doc(customerId)
    .update({
      ...customer,
      updatedAt: new Date()
    });
}

deleteCustomer(customerId: string) {
  return this.firestore
    .collection('customers')
    .doc(customerId)
    .delete();
}

}