import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { LoginService } from '../login/login.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatToolbarModule
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private static _isOpen = true;
  private static _stateChangeSubject = new Subject<boolean>();
  static get isOpen(): boolean {
    return SidebarComponent._isOpen;
  }
  static get stateChange$() {
    return SidebarComponent._stateChangeSubject.asObservable();
  }
  isSidebarOpen = SidebarComponent._isOpen;

  menuItems = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard',
    },
    {
      label: 'Report',
      icon: 'assessment',
      route: '/report',
    },
  ];

  currentYear = new Date().getFullYear();
  companyName = 'Your Company';

  @Output() sidebarStateChange = new EventEmitter<boolean>();

  constructor(
    private router: Router,
    private loginService: LoginService
  ) {
    this.isSidebarOpen = SidebarComponent._isOpen;
    SidebarComponent._stateChangeSubject.subscribe(isOpen => {
      this.isSidebarOpen = isOpen;
      this.sidebarStateChange.emit(isOpen);
    });
  }

  toggleSidebar(): void {
    SidebarComponent._isOpen = !SidebarComponent._isOpen;
    this.isSidebarOpen = SidebarComponent._isOpen;
    SidebarComponent._stateChangeSubject.next(SidebarComponent._isOpen);
  }

  logout() {
    this.loginService.logout();
    this.router.navigate(['/login']);
  }

  getUserName(): string {
    return 'User';
  }
}
