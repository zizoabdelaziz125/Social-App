import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _httpClient = inject(HttpClient);
  private readonly _router = inject(Router);
  
  signUp(registerDTO: Object): Observable<any>{
    return this._httpClient.post(environment.baseUrl + '/users/signup', registerDTO);
  }

  signIn(loginDTO: Object): Observable<any>{
    return this._httpClient.post(environment.baseUrl + '/users/signin', loginDTO);
  }

  signOut(): void {
    localStorage.removeItem('token');
    this._router.navigate(['/login']);
  }

  changePassword(data:Object): Observable<any> {
    return this._httpClient.patch(
      `${environment.baseUrl}/users/change-password`,
      data,
    );
  }

}
