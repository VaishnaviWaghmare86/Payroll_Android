import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../../../core/services/auth.service';
import { environment } from '../../../../../environments/environment';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  public appName = environment.appName;
  public currentYear = new Date().getFullYear();

  // Signals for UI state
  public isLoading = signal(false);
  public hidePassword = signal(true);
  public errorMessage = signal<string | null>(null);

  public loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rememberMe: [false]
  });

  public togglePasswordVisibility(): void {
    this.hidePassword.update(hide => !hide);
  }

  public onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { email, password, rememberMe } = this.loginForm.getRawValue();

    // The AuthService currently uses a mock implementation returning an Observable.
    // In Phase 3 Step 3, we will integrate this with the real backend.
    this.authService.login(email, password, rememberMe).subscribe({
      next: () => {
        // Handle "Remember Me" logic strategy:
        // By default, AuthService stores the token in localStorage.
        // If rememberMe is false, a real implementation might use sessionStorage instead.
        // For now, we rely on the existing localStorage behavior and will refine in Step 3.
        
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err: any) => {
        this.isLoading.set(false);
        
        // Use the userFriendly message mapped by AuthService if available
        const message = err?.userFriendly || 'Invalid email or password. Please try again.';
        
        // Log the technical error internally
        console.error('[LoginComponent] Authentication failed:', err?.technical || err);
        
        this.errorMessage.set(message);
        
        // Clear the password field for security on failed attempts
        this.loginForm.controls.password.reset();
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }
}
