import { Component, OnInit } from '@angular/core';
import { CustomerService } from 'src/app/core/services/customer.service';
import { Customer } from 'src/app/models/customer.model';

@Component({
  selector: 'app-statistics',
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss']
})
export class StatisticsComponent implements OnInit {
  totalCustomers = 0;
  averageAge = 0;
  standardDeviation = 0;
  youngestAge = 0;
  oldestAge = 0;

  constructor(
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.customerService.getCustomers().subscribe((customers: Customer[]) => {
      const ages = customers
        .map(customer => Number(customer.age))
        .filter(age => Number.isFinite(age) && age > 0 && age <= 120);

      if (!ages.length) {
        this.totalCustomers = 0;
        this.averageAge = 0;
        this.standardDeviation = 0;
        this.youngestAge = 0;
        this.oldestAge = 0;
        return;
      }

      this.totalCustomers = ages.length;

      const sum = ages.reduce((total, age) => total + age, 0);

      this.averageAge = sum / ages.length;

      const variance = ages.reduce((total, age) => {
        return total + Math.pow(age - this.averageAge, 2);
      }, 0) / ages.length;

      this.standardDeviation = Math.sqrt(variance);
      this.youngestAge = Math.min(...ages);
      this.oldestAge = Math.max(...ages);
    });
  }
}