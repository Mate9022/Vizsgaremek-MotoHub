import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  email = '';
  password = '';
  successMessage = signal('');
  errorMessage = signal('');

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  login() {
    this.successMessage.set('');
    this.errorMessage.set('');

    this.auth.login(this.email, this.password).subscribe({
      next: (response) => {
        this.auth.saveSession(response.token, response.user);
        this.successMessage.set('Sikeres bejelentkezés!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.errorMessage.set(
          error.error?.message || 'Hiba történt a bejelentkezés során'
        );
      },
    });
  }
}