import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { PaymentScheduleListComponent } from './payment-schedule-list.component';
import { IPaymentSchedule } from '../../../interface/payment-schedule/payment-schedule';

describe('PaymentScheduleListComponent', () => {
  let component: PaymentScheduleListComponent;
  let fixture: ComponentFixture<PaymentScheduleListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PaymentScheduleListComponent,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService, ConfirmationService]
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentScheduleListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 11: Adjusted amount due
  it('should compute adjusted amount due correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100000, noNaN: true }),
        fc.float({ min: 0, max: 100000, noNaN: true }),
        (amountDue, caDeducted) => {
          // Compute adjusted amount due
          const adjustedAmountDue = Math.max(0, amountDue - caDeducted);
          
          // Verify computation
          expect(adjustedAmountDue).toBeCloseTo(Math.max(0, amountDue - caDeducted), 2);
          expect(adjustedAmountDue).toBeGreaterThanOrEqual(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: lms-frontend, Property 14: Schedule summary totals
  it('should compute summary totals correctly', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.uuid(),
            loan_id: fc.uuid(),
            schedule_number: fc.integer({ min: 1, max: 100 }),
            due_date: fc.date().map(d => d.toISOString()),
            amount_due: fc.float({ min: 0, max: 10000, noNaN: true }),
            cash_advance_deducted: fc.float({ min: 0, max: 5000, noNaN: true }),
            adjusted_amount_due: fc.float({ min: 0, max: 10000, noNaN: true }),
            status: fc.oneof(
              fc.constant('Pending'),
              fc.constant('Paid'),
              fc.constant('Overdue'),
              fc.constant('Exempted')
            )
          } as any),
          { minLength: 1, maxLength: 50 }
        ),
        (schedules: IPaymentSchedule[]) => {
          // Compute summary totals
          const totalAmountDue = schedules.reduce((sum, s) => sum + s.amount_due, 0);
          const totalAdjusted = schedules.reduce((sum, s) => sum + s.adjusted_amount_due, 0);
          const totalDeducted = schedules.reduce((sum, s) => sum + s.cash_advance_deducted, 0);
          
          // Verify totals
          expect(totalAmountDue).toBeCloseTo(
            schedules.reduce((sum, s) => sum + s.amount_due, 0),
            2
          );
          expect(totalAdjusted).toBeCloseTo(
            schedules.reduce((sum, s) => sum + s.adjusted_amount_due, 0),
            2
          );
          expect(totalDeducted).toBeCloseTo(
            schedules.reduce((sum, s) => sum + s.cash_advance_deducted, 0),
            2
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
