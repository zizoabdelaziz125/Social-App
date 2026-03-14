import { Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../core/auth/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);

  messageError: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;
  registerSubscription: Subscription | null = null;

  registerForm: FormGroup = new FormGroup(
    {
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      username: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      dateOfBirth: new FormControl('', Validators.required),
      gender: new FormControl('', Validators.required),
      password: new FormControl('', Validators.required),
      rePassword: new FormControl('', Validators.required),
    },
    {
      validators: [this.confirmPasswordValidator],
      updateOn: 'change',
    },
  );

  getErrors(controlName: string): string[] {
    const control = this.registerForm.get(controlName);
    if (!control || !control.errors || !control.touched) return [];

    return Object.entries(control.errors).map(([key, value]: any) => {
      switch (key) {
        case 'required':
          return `${controlName} is required`;

        case 'minlength':
          return `Minimum ${value.requiredLength} characters required`;

        case 'maxlength':
          return `Maximum ${value.requiredLength} characters allowed`;

        case 'email':
          return 'Invalid email format';

        case 'passwordMismatch':
          return 'Passwords do not match';

        default:
          return 'Invalid field';
      }
    });
  }

  confirmPasswordValidator(group: AbstractControl) {
    const password = group.get('password')?.value;
    const rePassword = group.get('rePassword')?.value;
    if(password && rePassword && password !== rePassword) {
      group.get('rePassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (
      this.registerForm.valid &&
      (this.registerSubscription === null || this.registerSubscription.closed)
    ) {
      // console.log(this.registerForm.value);
      this.isLoading = true;

      this.registerSubscription = this._authService
        .signUp(this.registerForm.value)
        .subscribe({
          next: (response) => {
            console.log('Registration successful:', response);
            this._router.navigate(['/login']);
          },
          error: (error: HttpErrorResponse) => {
            this.messageError =
              error.error.message || 'An error occurred during registration';
            console.error('Registration error:', error);
            this.isLoading = false;
          },
          complete: () => {
            this.isLoading = false;
            this.registerSubscription = null;
          },
        });
    } else {
      this.registerForm.markAllAsTouched();
      console.log('Form is invalid');
    }
  }

  togglePasswordVisibility(passwordInput: HTMLInputElement): void {
    this.showPassword = !this.showPassword;
    if (passwordInput) {
      passwordInput.type = this.showPassword ? 'text' : 'password';
    }
  }

}
