import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { ContractFormComponent } from './contract-form.component';

describe('ContractFormComponent', () => {
  let component: ContractFormComponent;
  let fixture: ComponentFixture<ContractFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ContractFormComponent,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService]
    }).compileComponents();

    fixture = TestBed.createComponent(ContractFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 3: Interest rate split validation
  it('should validate interest rate split correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 1, noNaN: true }),
        fc.float({ min: 0, max: 1, noNaN: true }),
        fc.float({ min: 0, max: 1, noNaN: true }),
        (interestRate, remittanceRate, commissionRate) => {
          // Set form values
          component.form.patchValue({
            interest_rate: interestRate,
            remittance_rate: remittanceRate,
            commission_rate: commissionRate
          });

          // Mark fields as dirty to trigger validation display
          component.form.get('remittance_rate')?.markAsDirty();
          component.form.get('commission_rate')?.markAsDirty();

          const sum = Math.round((remittanceRate + commissionRate) * 1000) / 1000;
          const interestRounded = Math.round(interestRate * 1000) / 1000;
          const isValid = sum === interestRounded;

          // Check validation result
          if (isValid) {
            expect(component.hasRateSplitError).toBeFalsy();
          } else {
            expect(component.hasRateSplitError).toBeTruthy();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Example-based test for custom frequency field visibility
  it('should show custom interval field when frequency is Custom', () => {
    component.form.patchValue({ payment_frequency: 'Custom' });
    fixture.detectChanges();
    
    expect(component.isCustomFrequency).toBe(true);
  });

  it('should hide custom interval field when frequency is not Custom', () => {
    component.form.patchValue({ payment_frequency: 'Weekly' });
    fixture.detectChanges();
    
    expect(component.isCustomFrequency).toBe(false);
  });
});
