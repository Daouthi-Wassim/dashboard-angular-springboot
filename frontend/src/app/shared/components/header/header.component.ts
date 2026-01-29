import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { AvatarModule } from 'primeng/avatar';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterLink, ButtonModule, MenuModule, AvatarModule],
    template: `
    <header class="app-header">
      <div class="logo">
        <i class="pi pi-briefcase text-primary text-2xl mr-2"></i>
        <span class="font-bold text-xl">Invoicing App</span>
      </div>

      <div class="actions">
        <p-button 
          icon="pi pi-plus" 
          label="Nouveau" 
          styleClass="p-button-sm p-button-rounded mr-3"
          (click)="menu.toggle($event)">
        </p-button>
        
        <p-menu #menu [model]="quickActions" [popup]="true"></p-menu>

        <div class="user-profile flex align-items-center gap-2 cursor-pointer hover:bg-gray-100 p-2 border-round transition-duration-200">
          <p-avatar icon="pi pi-user" styleClass="mr-1" shape="circle"></p-avatar>
          <span class="text-sm font-medium">Admin</span>
          <i class="pi pi-angle-down text-xs"></i>
        </div>
      </div>
    </header>
  `,
    styles: [`
    .app-header {
      height: 64px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 1.5rem;
      background-color: var(--bg-white);
      border-bottom: 1px solid #e0e0e0;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .logo {
      display: flex;
      align-items: center;
      color: var(--text-primary);
    }
  `]
})
export class HeaderComponent {
    quickActions: MenuItem[] = [
        {
            label: 'Créer une Facture',
            icon: 'pi pi-file',
            routerLink: '/invoices/new'
        },
        {
            label: 'Créer un Devis',
            icon: 'pi pi-file-edit',
            routerLink: '/quotes/new'
        },
        {
            separator: true
        },
        {
            label: 'Nouveau Client',
            icon: 'pi pi-user-plus',
            routerLink: '/clients/new'
        }
    ];
}
