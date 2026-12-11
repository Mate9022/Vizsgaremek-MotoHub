import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private apiUrl = 'http://localhost:3000/api/auth';

  currentUser: {
    id: number;
    name: string;
    email: string;
  } | null = null;

  constructor(private http: HttpClient) {
    const savedUser = localStorage.getItem('motohub_user');

    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }
  }

  register(name: string, email: string, password: string) {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/register`,
      { name, email, password }
    );
  }

  login(email: string, password: string) {
    return this.http.post<{
      success: boolean;
      message: string;
      token: string;
      user: {
        id: number;
        name: string;
        email: string;
      };
    }>(`${this.apiUrl}/login`, { email, password });
  }

  saveSession(token: string, user: { id: number; name: string; email: string }) {
    localStorage.setItem('motohub_token', token);
    localStorage.setItem('motohub_user', JSON.stringify(user));
    this.currentUser = user;
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('motohub_token');
    localStorage.removeItem('motohub_user');
  }

  getToken() {
    return localStorage.getItem('motohub_token');
  }

  isLoggedIn() {
    return !!this.getToken();
  }
}