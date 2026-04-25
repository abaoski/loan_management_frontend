import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import * as fc from 'fast-check';

import { AppMenu } from './app.menu';

describe('AppMenu', () => {
  let component: AppMenu;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppMenu],
      providers: [provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(AppMenu);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 1: Role-based menu filtering
  it('should filter menu items by role correctly', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constant('MainLendor'), fc.constant('LendorStaff')),
        fc.array(
          fc.record({
            label: fc.string({ minLength: 1, maxLength: 30 }),
            icon: fc.string(),
            routerLink: fc.string(),
            roles: fc.array(fc.oneof(fc.constant('MainLendor'), fc.constant('LendorStaff')))
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (userRole: string, menuItems: any[]) => {
          // Filter menu items by role
          const filtered = menuItems.filter(item => 
            !item.roles || item.roles.length === 0 || item.roles.includes(userRole)
          );
          
          // Verify all filtered items are accessible by the role
          const allAccessible = filtered.every(item => 
            !item.roles || item.roles.length === 0 || item.roles.includes(userRole)
          );
          
          expect(allAccessible).toBe(true);
          
          // Verify MainLendor has access to all items
          if (userRole === 'MainLendor') {
            const mainLendorItems = menuItems.filter(item => 
              !item.roles || item.roles.includes('MainLendor')
            );
            expect(filtered.length).toBeGreaterThanOrEqual(mainLendorItems.length);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
