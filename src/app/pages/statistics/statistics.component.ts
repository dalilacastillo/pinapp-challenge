import { Component, OnInit } from '@angular/core';
import { CustomerService } from 'src/app/core/services/customer.service';
import { Customer } from 'src/app/models/customer.model';

@Component({
  selector: 'app-statistics',
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss']
})
export class StatisticsComponent implements OnInit {

  averageAge = 0;
  standardDeviation = 0;

  constructor(
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {

    this.customerService.getCustomers()
      .subscribe((customers: Customer[]) => {

        if (!customers.length) {
          return;
        }

        const ages = customers.map(customer => customer.age);

        this.averageAge =
          ages.reduce((sum, age) => sum + age, 0) / ages.length;

        const variance =
          ages.reduce(
            (sum, age) =>
              sum + Math.pow(age - this.averageAge, 2),
            0
          ) / ages.length;

        this.standardDeviation = Math.sqrt(variance);
      });

  }
}