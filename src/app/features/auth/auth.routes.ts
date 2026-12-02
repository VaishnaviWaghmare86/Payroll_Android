import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then(m => m.LoginComponent),
    title: 'Login – Enterprise Payroll'
  },
  {
    path: 'forgot-password',
    // Placeholder: component will be built in Phase 3
    loadComponent: () =>
      import('./pages/login/login.component').then(m => m.LoginComponent),
    title: 'Forgot Password – Enterprise Payroll'
  },
  {
    path: 'reset-password',
    // Placeholder: component will be built in Phase 3
    loadComponent: () =>
      import('./pages/login/login.component').then(m => m.LoginComponent),
    title: 'Reset Password – Enterprise Payroll'
  }
];

