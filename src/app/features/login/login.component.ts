import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/services/auth.service';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Subscription } from 'rxjs';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);
  private readonly _formBuilder = inject(FormBuilder);

  isLoading: boolean = false;
  showPassword: boolean = false;
  messageError: string = '';
  loginSubscription: Subscription | null = null;

  // Login Form
  // LoginForm: FormGroup = new FormGroup(
  //   {
  //     login: new FormControl('', [
  //       Validators.required,
  //       Validators.minLength(3),
  //     ]),
  //     password: new FormControl('', [Validators.required]),
  //   },
  //   { updateOn: 'submit' },
  // );

  // login form using formBuilder
  LoginForm: FormGroup = this._formBuilder.nonNullable.group(
    {
      login: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required]],
    },
    {
      updateOn: 'submit',
    },
  );

  getErrors(controlName: string): string[] {
    const control = this.LoginForm.get(controlName);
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

        default:
          return 'Invalid field';
      }
    });
  }

  onSubmit(): void {
    if (this.LoginForm.invalid) {
      this.LoginForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.loginSubscription = this._authService
      .signIn(this.LoginForm.value)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          this._router.navigate(['/feed']);
        },
        error: (err) => {
          this.isLoading = false;
          this.messageError =
            err.error.message || 'An error occurred during login';
        },
        complete: () => {
          this.isLoading = false;
        },
      });
  }

  togglePasswordVisibility(passwordInput: HTMLInputElement): void {
    this.showPassword = !this.showPassword;
    if (passwordInput) {
      passwordInput.type = this.showPassword ? 'text' : 'password';
    }
  }

}
