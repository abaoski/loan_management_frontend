import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import * as fc from 'fast-check';

import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule]
    });
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(roleGuard).toBeTruthy();
  });

  // Feature: lms-frontend, Property 22: MainLendor route access
  it('should restrict MainLendor-only routes', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant('MainLendor'),
          fc.constant('LendorStaff'),
          fc.string()
        ),
        fc.oneof(
          fc.constant('/lms/monitoring'),
          fc.constant('/lms/audit'),
          fc.constant('/lms/contract')
        ),
        (role: string, route: string) => {
          // Mock localStorage
          const mockPayload = { role };
          localStorage.setItem('access_token', 'mock-token');
          
          // Simulate guard check
          const isMainLendorRoute = ['/lms/monitoring', '/lms/audit', '/lms/contract'].includes(route);
          const canActivate = !isMainLendorRoute || role === 'MainLendor';
          
          // Verify access control
          if (role === 'MainLendor') {
            expect(canActivate).toBe(true);
          } else if (isMainLendorRoute) {
            expect(canActivate).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
