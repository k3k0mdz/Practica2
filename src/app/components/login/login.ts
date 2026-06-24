import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  // Datos del formulario
  loginData = {
    login: '',
    password: ''
  };

  message = '';
  isError = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(event: Event): void {
    event.preventDefault();

    this.isError = false;
    this.message = 'Conectando con el servidor...';
    console.log('Intentando login con:', this.loginData);

    this.authService.login(this.loginData).subscribe({
      next: (response: any) => {
        console.log('Respuesta recibida:', response);

        // Si llega aquí es porque el status es 200
        this.message = '¡Bienvenido!';
        this.isError = false;

        // Pequeño delay solo para mostrar el mensaje
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 500);
      },
      error: (err: any) => {
        this.isError = true;

        if (err.status === 404) {
          this.message = 'Usuario o contraseña incorrectos.';
        } else {
          this.message = `Error ${err.status}: ${err.statusText}`;
        }

        console.error('Detalle técnico:', err);
      }
    });
  }
}
