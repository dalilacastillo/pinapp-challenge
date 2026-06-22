import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  userName = '';
  isAdmin = false;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      const email = user?.email?.toLowerCase() || '';

      this.isAdmin = email === 'admin@pinapp.com';
      this.userName = this.getUserName(email);
    });
  }

  logout(): void {
    this.authService.logout();
  }

  private getUserName(email: string): string {
    if (!email) return '';

    const name = email.split('@')[0];

    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}