import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { LoginComponent } from './components/login/login';
import { PlayComponent } from './components/play/play';
import { RecordsComponent } from './components/records/records.component';
import { RegisterComponent } from './components/register/register';
import { PreferencesComponent } from './components/preferences/preferences';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'play', component: PlayComponent },
  { path: 'records', component: RecordsComponent },
  { path: 'preferences', component: PreferencesComponent },
  { path: '**', redirectTo: '' }
];