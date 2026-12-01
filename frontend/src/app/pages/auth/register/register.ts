import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../services/auth';

@Component({
  imports: [FormsModule],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  name = '';
  email = '';
  password = '';
  successMessage = '';
  errorMessage = '';

  constructor(private auth: Auth) {}

  register() {
  this.auth.register(this.name, this.email, this.password).subscribe({
    next: (response) => {
      this.successMessage = response.message;
    },
    error: (error) => {
      this.errorMessage = error.error?.message || 'Hiba történt a regisztráció során';
    }
  });
}
}