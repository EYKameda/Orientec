import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { AuthUser } from '../../models/funcionario';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  authUser$: Observable<AuthUser | null>;

  constructor(public authService: AuthService) {
    this.authUser$ = this.authService.authUser$;
  }

  ngOnInit(): void {
  }

  logout(): void {
    this.authService.logout();
  }
}
