import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  constructor(private http: HttpClient) {
  const savedUser = localStorage.getItem('motohub_user');

  if (savedUser) {
    this.currentUser = JSON.parse(savedUser);
  }
}

  currentUser: {
  id: number;
  name: string;
  email: string;
} | null = null;

logout() {
  this.currentUser = null;
  localStorage.removeItem('motohub_user');
}

  register(name: string, email: string, password: string) {
    return this.http.post<{ success: boolean; message: string }>('http://localhost:3000/api/auth/register', {
      name,
      email,
      password
    });
  }

  login(email: string, password: string) {
  return this.http.post<{
    success: boolean;
    message: string;
    user: {
      id: number;
      name: string;
      email: string;
    };
  }>('http://localhost:3000/api/auth/login', {
    email,
    password
  });
}
}