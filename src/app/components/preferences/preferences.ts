import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './preferences.html',
  styleUrl: './preferences.css'
})
export class PreferencesComponent implements OnInit {
  // Valores iniciales por defecto según el enunciado 
  prefs = {
    numUfos: 5,
    gameTime: 60,
    doubleSpeed: false
  };

  message = '';

  constructor(private router: Router) {}

  ngOnInit() {
    // Recuperar preferencias guardadas anteriormente 
    const saved = localStorage.getItem('preferences');
    if (saved) {
      this.prefs = JSON.parse(saved);
    }
  }

  savePreferences() {
    // Guardar las nuevas opciones elegidas por el usuario 
    localStorage.setItem('preferences', JSON.stringify(this.prefs));
    this.message = '¡Preferencias guardadas con éxito!';
    
    // Redirección opcional directa al juego tras aceptar 
    setTimeout(() => {
      this.router.navigate(['/play']);
    }, 1500);
  }
}