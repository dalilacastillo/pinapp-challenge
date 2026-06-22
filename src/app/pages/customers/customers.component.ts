import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from 'src/app/core/services/auth.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'src/app/shared/confirm-dialog/confirm-dialog.component';
import { CustomerService } from 'src/app/core/services/customer.service';
import { Customer } from 'src/app/models/customer.model';

class ImmediateErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null): boolean {
    return !!(control && control.invalid && control.value);
  }
}

class BirthDateErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null): boolean {
    const form = control?.parent;
    return !!(
      control &&
      control.value &&
      (control.invalid || form?.hasError('ageMismatch'))
    );
  }
}

function ageMatchesBirthDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const age = Number(control.get('age')?.value);
    const birthDate = control.get('birthDate')?.value;

    if (!age || !birthDate) return null;

    const today = new Date();
    const date = new Date(birthDate);

    let calculatedAge = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
      calculatedAge--;
    }

    return calculatedAge === age ? null : { ageMismatch: true };
  };
}

function validBirthDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null;

    const year = value.split('-')[0];

    if (year.length !== 4) return { invalidBirthDate: true };

    const selectedDate = new Date(value);
    const today = new Date();

    if (selectedDate > today) return { futureBirthDate: true };

    return null;
  };
}

function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null;

    return value.trim().length === 0 ? { whitespace: true } : null;
  };
}

function trimmedMinLengthValidator(minLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) return null;

    const trimmedValue = value.trim();

    if (!trimmedValue) return null;

    return trimmedValue.length < minLength
      ? { trimmedMinLength: true }
      : null;
  };
}

@Component({
  selector: 'app-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss'],
})
export class CustomersComponent implements OnInit {
  today = new Date().toISOString().split('T')[0];
  pageSize = 6;
  currentPage = 0;
  customerForm: FormGroup;
  selectedCustomerId: string | null = null;
  isEditing = false;
  dataSource = new MatTableDataSource<Customer>([]);
  defaultMatcher = new ImmediateErrorStateMatcher();
  birthDateMatcher = new BirthDateErrorStateMatcher();
  isAdmin = false;
  currentUserEmail = '';
  sortOption = 'firstName-asc';

  private formatText(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .split(' ')
      .filter(word => word)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  private normalizeText(value: string): string {
    return value.trim().toLowerCase();
  }

  private buildCustomerFromForm(): Customer {
    const formValue = this.customerForm.value;

    return {
      firstName: this.formatText(formValue.firstName),
      lastName: this.formatText(formValue.lastName),
      age: Number(formValue.age),
      birthDate: formValue.birthDate
    };
  }
  getLastUpdate(customer: Customer): string {
    if (!customer.updatedAt) {
      return '-';
    }

    const date = customer.updatedAt.toDate
      ? customer.updatedAt.toDate()
      : new Date(customer.updatedAt);

    return date.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }

  private isDuplicateCustomer(customer: Customer): boolean {
    return this.dataSource.data.some(existingCustomer => {
      const isSameCustomer =
        this.normalizeText(existingCustomer.firstName) === this.normalizeText(customer.firstName) &&
        this.normalizeText(existingCustomer.lastName) === this.normalizeText(customer.lastName) &&
        Number(existingCustomer.age) === Number(customer.age) &&
        existingCustomer.birthDate === customer.birthDate;

      if (this.isEditing) {
        return isSameCustomer && existingCustomer.id !== this.selectedCustomerId;
      }

      return isSameCustomer;
    });
  }

  private saveCustomerRequest(customer: Customer): void {
    const customerData = this.isEditing
      ? {
        ...customer,
        updatedBy: this.currentUserEmail
      }
      : customer;

    const request = this.isEditing && this.selectedCustomerId
      ? this.customerService.updateCustomer(this.selectedCustomerId, customerData)
      : this.customerService.addCustomer(customerData);

    request
      .then(() => {
        this.snackBar.open(
          this.isEditing ? 'Cliente actualizado correctamente' : 'Cliente guardado correctamente',
          'Cerrar',
          { duration: 3000 }
        );

        this.selectedCustomerId = null;
        this.isEditing = false;

        this.customerForm.reset();

        Object.keys(this.customerForm.controls).forEach(key => {
          this.customerForm.get(key)?.setErrors(null);
        });

        this.customerForm.markAsPristine();
        this.customerForm.markAsUntouched();
      })
      .catch(() => {
        this.snackBar.open('No se pudo guardar el cliente', 'Cerrar', {
          duration: 3000
        });
      });
  }

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private authService: AuthService
  ) {
    this.customerForm = this.fb.group({
      firstName: [
        '',
        [
          Validators.required,
          noWhitespaceValidator(),
          trimmedMinLengthValidator(2),
          Validators.maxLength(30),
          Validators.pattern(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/)
        ]
      ],
      lastName: [
        '',
        [
          Validators.required,
          noWhitespaceValidator(),
          trimmedMinLengthValidator(2), Validators.maxLength(30),
          Validators.pattern(/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/)
        ]
      ],
      age: [
        '',
        [
          Validators.required,
          Validators.min(1),
          Validators.max(120),
          Validators.pattern(/^\d{1,3}$/)
        ]
      ],
      birthDate: ['', [Validators.required, validBirthDateValidator()]]
    }, {
      validators: ageMatchesBirthDateValidator()
    });

    this.customerForm.get('age')?.valueChanges.subscribe(() => {
      this.customerForm.updateValueAndValidity({ emitEvent: false });
    });

    this.customerForm.get('birthDate')?.valueChanges.subscribe(() => {
      this.customerForm.updateValueAndValidity({ emitEvent: false });
    });
  }

  ngOnInit(): void {
    this.customerService.getCustomers().subscribe((customers) => {
      this.dataSource.data = customers;
    });

    this.authService.user$.subscribe(user => {
      const email = user?.email?.toLowerCase() || '';

      this.currentUserEmail = email;
      this.isAdmin = email === 'admin@pinapp.com';
    });
  }

  get firstNameError(): string {
    const control = this.customerForm.get('firstName');
    if (!control || (!control.touched && !control.value)) return '';

    if (control.hasError('required') || control.hasError('whitespace')) {
      return 'El nombre es obligatorio';
    }
    if (control.hasError('trimmedMinLength')) return 'El nombre debe tener al menos 2 letras';
    if (control.hasError('maxlength')) return 'El nombre no puede superar los 30 caracteres';
    if (control.hasError('pattern')) return 'El nombre solo puede contener letras';

    return '';
  }

  get lastNameError(): string {
    const control = this.customerForm.get('lastName');
    if (!control || (!control.touched && !control.value)) return '';

    if (control.hasError('required') || control.hasError('whitespace')) {
      return 'El apellido es obligatorio';
    }

    if (control.hasError('trimmedMinLength')) return 'El apellido debe tener al menos 2 letras';
    if (control.hasError('maxlength')) return 'El apellido no puede superar los 30 caracteres';
    if (control.hasError('pattern')) return 'El apellido solo puede contener letras';

    return '';
  }

  get ageError(): string {
    const control = this.customerForm.get('age');
    if (!control || !control.value) return '';

    if (control.hasError('pattern')) return 'La edad solo puede contener números y hasta 3 dígitos';
    if (control.hasError('min') || control.hasError('max')) return 'La edad debe estar entre 1 y 120';

    return '';
  }

  get birthDateError(): string {
    const control = this.customerForm.get('birthDate');
    if (!control || !control.value) return '';

    if (control.hasError('invalidBirthDate')) return 'Ingresá una fecha válida';
    if (control.hasError('futureBirthDate')) return 'La fecha no puede ser futura';
    if (this.customerForm.hasError('ageMismatch')) return 'La edad no coincide con la fecha de nacimiento';

    return '';
  }


  allowOnlyNumbers(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];

    if (allowedKeys.includes(event.key)) return;

    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    this.dataSource.filter = value.trim().toLowerCase();
    this.currentPage = 0;
  }

  get totalCustomers(): number {
    return this.sortedCustomers.length;
  }

  get totalPages(): number {
    return Math.ceil(this.totalCustomers / this.pageSize) || 1;
  }

  get paginatedCustomers(): Customer[] {
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;

    return this.sortedCustomers.slice(start, end);
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
    }
  }

  onSortChange(): void {
    this.currentPage = 0;
  }

  get sortedCustomers(): Customer[] {
    const customers = [...this.dataSource.filteredData];

    switch (this.sortOption) {
      case 'firstName-asc':
        return customers.sort((a, b) =>
          this.compareText(a.firstName, b.firstName)
        );

      case 'lastName-asc':
        return customers.sort((a, b) =>
          this.compareText(a.lastName, b.lastName)
        );

      case 'age-asc':
        return customers.sort((a, b) =>
          Number(a.age) - Number(b.age)
        );

      case 'age-desc':
        return customers.sort((a, b) =>
          Number(b.age) - Number(a.age)
        );

      case 'birthDate-asc':
        return customers.sort((a, b) =>
          new Date(a.birthDate).getTime() - new Date(b.birthDate).getTime()
        );

      case 'birthDate-desc':
        return customers.sort((a, b) =>
          new Date(b.birthDate).getTime() - new Date(a.birthDate).getTime()
        );

      default:
        return customers;
    }
  }

  private compareText(a: string, b: string): number {
    return a.localeCompare(b, 'es', {
      sensitivity: 'base'
    });
  }

  editCustomer(customer: Customer): void {
    if (!customer.id) return;

    this.selectedCustomerId = customer.id;
    this.isEditing = true;

    this.customerForm.patchValue({
      firstName: customer.firstName,
      lastName: customer.lastName,
      age: customer.age,
      birthDate: customer.birthDate
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openDeleteConfirmation(customer: Customer): void {

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      disableClose: true,
      data: {
        title: 'Eliminar cliente',
        message: `¿Estás seguro de eliminar a ${customer.firstName} ${customer.lastName}? Una vez realizada la operación no se puedes deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        confirmColor: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(result => {

      if (!result || !customer.id) return;

      this.customerService.deleteCustomer(customer.id)
        .then(() => {

          this.snackBar.open(
            'Cliente eliminado correctamente',
            'Cerrar',
            { duration: 3000 }
          );

        })
        .catch(() => {

          this.snackBar.open(
            'No se pudo eliminar el cliente',
            'Cerrar',
            { duration: 3000 }
          );

        });

    });

  }

  cancelEdit(): void {
    this.selectedCustomerId = null;
    this.isEditing = false;

    this.customerForm.reset();

    Object.keys(this.customerForm.controls).forEach(key => {
      this.customerForm.get(key)?.setErrors(null);
    });

    this.customerForm.markAsPristine();
    this.customerForm.markAsUntouched();
  }


  saveCustomer(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();

      this.snackBar.open('Revisá los datos ingresados', 'Cerrar', {
        duration: 3000
      });

      return;
    }

    const customer: Customer = this.buildCustomerFromForm();

    if (!this.isEditing && this.isDuplicateCustomer(customer)) {
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '450px',
        disableClose: true,
        data: {
          title: 'Cliente duplicado',
          message: 'Ya existe un cliente con los mismos datos. ¿Querés crearlo igualmente?',
          confirmText: 'Crear igual',
          cancelText: 'Cancelar',
          confirmColor: 'primary'
        }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.saveCustomerRequest(customer);
        }
      });

      return;
    }

    this.saveCustomerRequest(customer);
  }
}