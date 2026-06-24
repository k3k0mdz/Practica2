import { Component, OnInit, OnDestroy, HostListener, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

interface GameObject {
  x: number; y: number; dirX: number; dirY: number; speed: number;
}

@Component({
  selector: 'app-play',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './play.html',
  styleUrl: './play.css'
})
export class PlayComponent implements OnInit, OnDestroy {
  score: number = 0;
  timeLeft: number = 60;
  numUfos: number = 5;
  doubleSpeed: boolean = false;
  gameActive: boolean = true;

  playerX: number = 375;
  ufos: GameObject[] = [];
  missile: { x: number, y: number, active: boolean } = { x: 0, y: 0, active: false };

  private animationId: number | null = null;
  private timerInterval: any;


  private bgMusic = new Audio('/audio/music.mp3');
  private shootSound = new Audio('/audio/shoot.mp3');
  private explosionSound = new Audio('/audio/explosion.mp3');
  isMuted: boolean = false;
  volume: number = 50; 

  constructor(
    private authService: AuthService, 
    private http: HttpClient,
    private router: Router,
    private ngZone: NgZone 
  ) {
    this.bgMusic.loop = true;
    this.updateVolume();
  }

  ngOnInit() {
    this.loadPreferences();
    this.startGame();
    this.bgMusic.play().catch(() => console.log("Interacción requerida para audio"));
  }

  ngOnDestroy() {
    this.stopGame();
    this.bgMusic.pause();
    this.bgMusic.src = '';
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.bgMusic.muted = this.isMuted;
    this.shootSound.muted = this.isMuted;
    this.explosionSound.muted = this.isMuted;
  }

  updateVolume() {
    const vol = this.volume / 100;
    this.bgMusic.volume = vol;
    this.shootSound.volume = vol;
    this.explosionSound.volume = vol;
  }

  

  startGame() {
    this.gameActive = true;
    this.score = 0;
    this.generateUfos();
    this.ngZone.runOutsideAngular(() => this.gameLoop());
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) this.ngZone.run(() => this.stopGame());
    }, 1000);
  }

  gameLoop() {
    if (!this.gameActive) return;
    this.updateGame();
    this.animationId = requestAnimationFrame(() => this.gameLoop());
  }

  generateUfos() {
    this.ufos = [];
    for (let i = 0; i < this.numUfos; i++) {
      this.ufos.push({
        x: Math.random() * 700, y: Math.random() * 200,
        dirX: Math.random() > 0.5 ? 1 : -1, dirY: Math.random() > 0.5 ? 1 : -1,
        speed: this.doubleSpeed ? 3 : 1.5 
      });
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (!this.gameActive) return;
    if (this.bgMusic.paused && !this.isMuted) this.bgMusic.play();
    if (event.key === 'ArrowLeft' && this.playerX > 0) this.playerX -= 25;
    else if (event.key === 'ArrowRight' && this.playerX < 730) this.playerX += 25;
    else if (event.key === ' ' && !this.missile.active) this.shoot();
  }

  shoot() {
    this.missile.active = true;
    this.missile.x = this.playerX + 32;
    this.missile.y = 440;
    this.shootSound.currentTime = 0;
    this.shootSound.play().catch(() => {});
  }

  updateGame() {
    this.ufos.forEach(ufo => {
      ufo.x += ufo.dirX * ufo.speed;
      ufo.y += ufo.dirY * ufo.speed;
      if (ufo.x <= 0 || ufo.x >= 740) ufo.dirX *= -1;
      if (ufo.y <= 0 || ufo.y >= 440) ufo.dirY *= -1;
    });

    if (this.missile.active) {
      this.missile.y -= 10;
      if (this.missile.y < 0) {
        this.missile.active = false;
        this.ngZone.run(() => this.score = Math.max(0, this.score - 25));
      }
      this.checkCollisions();
    }
  }

  checkCollisions() {
    this.ufos.forEach((ufo, index) => {
      if (this.missile.active && 
          this.missile.x > ufo.x && this.missile.x < ufo.x + 60 &&
          this.missile.y > ufo.y && this.missile.y < ufo.y + 60) {
        this.ufos.splice(index, 1);
        this.missile.active = false;
        this.ngZone.run(() => {
          this.score += 100;
          this.explosionSound.currentTime = 0;
          this.explosionSound.play().catch(() => {});
        });
        if (this.ufos.length === 0) this.generateUfos();
      }
    });
  }

  
  stopGame() {
    this.gameActive = false;
    this.bgMusic.pause();
    if (this.animationId) cancelAnimationFrame(this.animationId);
    clearInterval(this.timerInterval);
    this.calculateFinalScore();
    if (this.authService.isLoggedIn()) this.saveScoreToServer();
  }

  calculateFinalScore() {
    let final = this.score;
    const minutes = (this.timeLeft === 180) ? 3 : (this.timeLeft === 120 ? 2 : 1);
    final /= minutes;
    final -= (this.numUfos - 1) * 50;
    if (this.doubleSpeed) final += 250;
    this.score = Math.floor(Math.max(0, final));
  }

  saveScoreToServer() {
    const token = this.authService.getToken(); 
    const body = new URLSearchParams();
    body.set('punctuation', this.score.toString());
    body.set('ufos', this.numUfos.toString());
    body.set('disposedTime', this.timeLeft.toString());
    const headers = new HttpHeaders().set('Authorization', token || '').set('Content-Type', 'application/x-www-form-urlencoded');
    this.http.post('http://wd.etsisi.upm.es:10000/records', body.toString(), { headers }).subscribe({
      next: () => {
        alert(`¡Récord guardado!\nPuntos: ${this.score}`);
        this.router.navigate(['/records']);
      },
      error: () => this.router.navigate(['/records'])
    });
  }

  loadPreferences() {
    const saved = localStorage.getItem('preferences');
    if (saved) {
      const prefs = JSON.parse(saved);
      this.numUfos = Number(prefs.numUfos) || 5;
      this.timeLeft = Number(prefs.gameTime) || 60;
      this.doubleSpeed = prefs.doubleSpeed || false;
    }
  }
}