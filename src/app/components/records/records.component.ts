import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http'; 
import { RecordsService } from '../../services/records';
import { AuthService } from '../../services/auth';

@Component({
    selector: 'app-records',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './records.html',
    styleUrl: './records.css'
  })
export class RecordsComponent implements OnInit {
  publicRecords: any[] = [];
  personalRecords: any[] = [];
  isLoggedIn = false;

  constructor(
    private recordsService: RecordsService, 
    private authService: AuthService,
    private http: HttpClient 
  ) {}

  
  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();
    const user = this.authService.getUsername();
  
    if (user) {
      
      setTimeout(() => {
        this.loadPersonalRecords(user);
      }, 300);
    }
    this.loadPublicRecords();
  }

  loadPublicRecords() {
    this.recordsService.getGeneralRecords().subscribe({
      next: (res: any) => {
        // La UPM a veces devuelve un array directo o un objeto con .records
        this.publicRecords = Array.isArray(res) ? res : (res.records ?? []);
      },
      error: (err) => console.error("Error récords públicos:", err)
    });
  }

  loadPersonalRecords(username: string) {
    // LLAMADA A TU NODO (PUERTO 3000)
    // Es la única forma de ver los datos de 'marsbd' que la UPM guardó por ti
    this.http.get(`http://localhost:3000/records/${username}`).subscribe({
      next: (data: any) => {
        console.log("Datos recibidos de Node:", data);
        this.personalRecords = data;
      },
      error: (err) => console.error("Error conectando a scoreserver.js:", err)
    });
  }
}