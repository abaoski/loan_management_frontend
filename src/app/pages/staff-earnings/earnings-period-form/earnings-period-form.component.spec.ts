import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { EarningsPeriodFormComponent } from './earnings-period-form.component';

describe('EarningsPeriodFormComponent', () => {
  let component: EarningsPeriodFormComponent;
  let fixture: ComponentFixture<EarningsPeriodFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EarningsPeriodFormComponent,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService, ConfirmationService]
    }).compileComponents();

    fixture = TestBed.createComponent(EarningsPeriodFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 19: Earnings net amount
  it('should compute net amount correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        fc.float({ min: 0, max: 1000000, noNaN: true }),
        (grossAmount, deductions) => {
          // Set values
          component.grossAmount = grossAmount;
          component.form.patchValue({ deductions });
          
          // Trigger computation
          component.computeNetAmount();
          
          // Verify computation
          const expectedNet = grossAmount - deductions;
          expect(component.netAmount).toBeCloseTo(expectedNet, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});
