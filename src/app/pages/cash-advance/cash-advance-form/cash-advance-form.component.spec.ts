import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { CashAdvanceFormComponent } from './cash-advance-form.component';

describe('CashAdvanceFormComponent', () => {
  let component: CashAdvanceFormComponent;
  let fixture: ComponentFixture<CashAdvanceFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CashAdvanceFormComponent,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService]
    }).compileComponents();

    fixture = TestBed.createComponent(CashAdvanceFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 17: CA computation
  it('should compute cash advance amounts correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 100, max: 100000, noNaN: true }),
        fc.float({ min: 0, max: 1, noNaN: true }),
        (advanceAmount, caInterestRate) => {
          // Set form values
          component.form.patchValue({
            advance_amount: advanceAmount,
            ca_interest_rate: caInterestRate
          });
          
          // Trigger computation
          component.computeCashAdvance();
          
          // Expected values
          const expectedInterest = advanceAmount * caInterestRate;
          const expectedTotal = advanceAmount + expectedInterest;
          
          // Verify computation
          expect(component.caInterestAmount).toBeCloseTo(expectedInterest, 2);
          expect(component.totalDeductible).toBeCloseTo(expectedTotal, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});
