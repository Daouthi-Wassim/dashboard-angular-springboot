import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { HeaderComponent } from './shared/components/header/header.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    ToastModule,
    ConfirmDialogModule,
    HeaderComponent,
    SidebarComponent
  ],
  template: `
    <div class="layout-wrapper">
      <app-header></app-header>
      
      <div class="layout-content-wrapper">
        <app-sidebar></app-sidebar>
        
        <main class="layout-main">
          <div class="p-4">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>

      <p-toast position="top-right"></p-toast>
      <p-confirmDialog></p-confirmDialog>
    </div>
  `,
  styles: [`
    .layout-wrapper {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .layout-content-wrapper {
      display: flex;
      flex: 1;
    }

    .layout-main {
      flex: 1;
      background-color: var(--bg-light);
      overflow-x: hidden;
    }
  `]
})
export class AppComponent {
  title = 'Gestion Factures & Devis';
}
