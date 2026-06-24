import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  userData = { username: '', email: '', password: '', repeatPassword: '' };
  userExistsMessage = '';
  isUserAvailable = true;
  message = '';
  isError: boolean = false;

  constructor(private authService: AuthService, private router: Router) {}

  checkUsername() {
    if (!this.userData.username) return;

    this.authService.checkUserExists(this.userData.username).subscribe({
      next: (res: any) => { // Añadimos : any para evitar errores de tipo
        this.isUserAvailable = false;
        this.userExistsMessage = '❌ Username already taken';
      },
      error: (err: any) => { // Añadimos : any para evitar errores de tipo
        this.isUserAvailable = true;
        this.userExistsMessage = '✅ Username available';
      }
    });
  }

  onRegister() {
    
    if (this.userData.password !== this.userData.repeatPassword) {
      this.isError = true;
      this.message = 'Passwords do not match';
      return;
    }
  
    
    const cleanData = {
      username: this.userData.username,
      password: this.userData.password,
      email: this.userData.email
    };
  
    this.message = 'Connecting to server...';
  
  
    this.authService.register(cleanData).subscribe({
      next: () => {
        this.isError = false;
        this.message = '¡Registro completado con éxito! 🚀';
     
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.isError = true;
       
        this.message = 'Error: ' + (err.error?.message || 'Check your data');
        console.error('Registration Error:', err);
      }
    });
  }
}