import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    template: `
    <aside class="app-sidebar">
      <nav class="sidebar-nav">
        <ul>
          <li *ngFor="let item of menuItems">
            <a [routerLink]="item.route" 
               routerLinkActive="active" 
               [routerLinkActiveOptions]="{exact: item.exact}"
               class="nav-link">
              <i [class]="item.icon"></i>
              <span>{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="sidebar-footer">
        <p class="text-xs text-center text-muted">
          v1.0.0 <br> © 2026 RedBoost
        </p>
      </div>
    </aside>
  `,
    styles: [`
    .app-sidebar {
      width: 250px;
      height: calc(100vh - 64px);
      background-color: var(--bg-white);
      border-right: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 64px;
    }

    .sidebar-nav {
      flex: 1;
      padding: 1.5rem 0;
      overflow-y: auto;
    }

    ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .nav-link {
      display: flex;
      align-items: center;
      padding: 0.75rem 1.5rem;
      color: var(--text-secondary);
      text-decoration: none;
      transition: all 0.2s ease;
      border-left: 3px solid transparent;
      font-weight: 500;
    }

    .nav-link:hover {
      background-color: #f5f9ff;
      color: var(--primary-color);
    }

    .nav-link.active {
      background-color: #e3f2fd;
      color: var(--primary-color);
      border-left-color: var(--primary-color);
    }

    .nav-link i {
      margin-right: 1rem;
      font-size: 1.1rem;
      width: 20px;
      text-align: center;
    }

    .sidebar-footer {
      padding: 1rem;
      border-top: 1px solid #e0e0e0;
    }
  `]
})
export class SidebarComponent {
    menuItems = [
        { label: 'Tableau de bord', icon: 'pi pi-th-large', route: '/dashboard', exact: true },
        { label: 'Clients', icon: 'pi pi-users', route: '/clients', exact: false },
        { label: 'Produits & Services', icon: 'pi pi-box', route: '/products', exact: false },
        { label: 'Devis', icon: 'pi pi-file-edit', route: '/quotes', exact: false },
        { label: 'Factures', icon: 'pi pi-file', route: '/invoices', exact: false },
        { label: 'Paramètres', icon: 'pi pi-cog', route: '/settings', exact: false }
    ];
}
