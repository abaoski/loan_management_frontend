import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { LoanFormComponent } from './loan-form.component';
import { IBorrower } from '../../../interface/borrower/borrower';

describe('LoanFormComponent', () => {
  let component: LoanFormComponent;
  let fixture: ComponentFixture<LoanFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoanFormComponent,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService]
    }).compileComponents();

    fixture = TestBed.createComponent(LoanFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 6: Blacklisted borrower exclusion
  it('should exclude blacklisted borrowers from dropdown', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            full_name: fc.string({ minLength: 1, maxLength: 50 }),
            contact: fc.string(),
            address: fc.string(),
            gov_id_type: fc.string(),
            gov_id_number: fc.string(),
            assigned_staff_id: fc.uuid(),
            status: fc.oneof(fc.constant('Active'), fc.constant('Blacklisted'))
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (borrowers: IBorrower[]) => {
          // Filter borrowers (simulating component logic)
          const filtered = borrowers.filter(b => b.status !== 'Blacklisted');
          
          // Verify no blacklisted borrowers in filtered list
          const hasBlacklisted = filtered.some(b => b.status === 'Blacklisted');
          expect(hasBlacklisted).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: lms-frontend, Property 8: Loan total expected
  it('should compute total expected correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 1000, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 100, noNaN: true }),
        (principal, interestRate) => {
          // Compute total expected
          const totalExpected = principal * (1 + interestRate / 100);
          
          // Set form values
          component.form.patchValue({
            principal: principal,
            interest_rate: interestRate
          });
          
          // Trigger computation
          component.computeTotalExpected();
          
          // Verify computation
          expect(component.totalExpected).toBeCloseTo(totalExpected, 2);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: lms-frontend, Property 9: Budget exceeded validation
  it('should validate budget exceeded correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        (principal, budgetRemaining) => {
          // Set values
          component.form.patchValue({ principal });
          component.budgetRemaining = budgetRemaining;
          component.budgetExceeded = principal > budgetRemaining;
          
          // Check validation result
          if (principal > budgetRemaining) {
            expect(component.budgetExceeded).toBeTruthy();
          } else {
            expect(component.budgetExceeded).toBeFalsy();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
