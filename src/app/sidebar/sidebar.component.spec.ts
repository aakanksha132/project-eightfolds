import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent, RouterModule.forRoot([])]
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have menu items', () => {
    expect(component.menuItems.length).toBeGreaterThan(0);
  });

  it('should have Dashboard menu item', () => {
    const dashboardItem = component.menuItems.find(item => item.label === 'Dashboard');
    expect(dashboardItem).toBeTruthy();
    expect(dashboardItem?.icon).toBe('dashboard');
  });

  it('should have Report menu item', () => {
    const reportItem = component.menuItems.find(item => item.label === 'Report');
    expect(reportItem).toBeTruthy();
    expect(reportItem?.icon).toBe('assessment');
  });
});
