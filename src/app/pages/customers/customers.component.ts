import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';

import { CustomerService } from 'src/app/core/services/customer.service';
import { Customer } from 'src/app/models/customer.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss'],
})
export class CustomersComponent implements OnInit {
  customerForm: FormGroup;
  displayedColumns: string[] = ['firstName', 'lastName', 'age', 'birthDate'];
  dataSource = new MatTableDataSource<Customer>([]);

  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private snackBar: MatSnackBar
  ) {
    this.customerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      age: ['', [Validators.required, Validators.min(1), Validators.max(120)]],
      birthDate: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.customerService.getCustomers().subscribe((customers) => {
      this.dataSource.data = customers;
      this.dataSource.sort = this.sort;
    });
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
  }

  saveCustomer(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    const customer: Customer = this.customerForm.value;

    this.customerService.addCustomer(customer)
     .then(() => {
  this.snackBar.open('Cliente guardado correctamente', 'Cerrar', {
    duration: 3000
  });

  this.customerForm.reset();
})
      .catch((error) => {
        console.error('Error al guardar cliente:', error);
      });
  }
}