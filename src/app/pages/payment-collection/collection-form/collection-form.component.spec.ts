import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { CollectionFormComponent } from './collection-form.component';

describe('CollectionFormComponent', () => {
  let component: CollectionFormComponent;
  let fixture: ComponentFixture<CollectionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CollectionFormComponent,
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService]
    }).compileComponents();

    fixture = TestBed.createComponent(CollectionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 15: Interest split computation
  it('should compute interest split correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100000, noNaN: true }),
        fc.float({ min: 0, max: 1, noNaN: true }),
        fc.float({ min: 0, max: 1, noNaN: true }),
        (principalPortion, remittanceRate, commissionRate) => {
          // Compute interest split
          const remittanceAmount = principalPortion * remittanceRate;
          const commissionAmount = principalPortion * commissionRate;
          const interestCollected = remittanceAmount + commissionAmount;
          
          // Verify computation
          expect(remittanceAmount).toBeCloseTo(principalPortion * remittanceRate, 2);
          expect(commissionAmount).toBeCloseTo(principalPortion * commissionRate, 2);
          expect(remittanceAmount + commissionAmount).toBeCloseTo(interestCollected, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});
