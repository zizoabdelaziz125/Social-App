import { Component, inject } from '@angular/core';
import { initFlowbite } from 'flowbite';
import { RouterLink, RouterLinkActive } from "@angular/router";
import { AuthService } from '../../../../core/auth/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  private readonly _authService = inject(AuthService);
  loggedUser: any = JSON.parse(localStorage.getItem('user') || '{}');
  
  ngOnInit(): void {
    initFlowbite();
  }

  logOut(): void {
    this._authService.signOut();
  } 

}
