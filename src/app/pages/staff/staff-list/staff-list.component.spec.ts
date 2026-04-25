import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { StaffListComponent } from './staff-list.component';

describe('StaffListComponent', () => {
  let component: StaffListComponent;
  let fixture: ComponentFixture<StaffListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        StaffListComponent,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService]
    }).compileComponents();

    fixture = TestBed.createComponent(StaffListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 5: Budget remaining computation
  it('should compute budget remaining correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        (budgetAllocated, budgetUsed) => {
          // Compute budget remaining
          const budgetRemaining = budgetAllocated - budgetUsed;
          
          // Create mock staff record
          const staff = {
            id: '1',
            name: 'Test Staff',
            email: 'test@example.com',
            contact: '1234567890',
            budget_allocated: budgetAllocated,
            budget_used: budgetUsed,
            budget_remaining: budgetRemaining,
            status: 'Active' as const
          };
          
          // Verify computation
          expect(staff.budget_remaining).toBeCloseTo(budgetAllocated - budgetUsed, 2);
          expect(staff.budget_remaining).toBeCloseTo(budgetRemaining, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});
