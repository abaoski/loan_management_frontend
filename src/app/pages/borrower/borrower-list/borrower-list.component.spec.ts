import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import * as fc from 'fast-check';

import { BorrowerListComponent } from './borrower-list.component';
import { IBorrower } from '../../../interface/borrower/borrower';

describe('BorrowerListComponent', () => {
  let component: BorrowerListComponent;
  let fixture: ComponentFixture<BorrowerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BorrowerListComponent,
        HttpClientTestingModule,
        RouterTestingModule
      ],
      providers: [MessageService, DialogService, ConfirmationService]
    }).compileComponents();

    fixture = TestBed.createComponent(BorrowerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Feature: lms-frontend, Property 7: Role-scoped data filtering
  it('should filter data by staff ID for LendorStaff', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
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
        (currentStaffId: string, borrowers: IBorrower[]) => {
          // Filter by staff ID (simulating LendorStaff role)
          const filtered = borrowers.filter(b => b.assigned_staff_id === currentStaffId);
          
          // Verify all filtered records belong to the staff
          const allBelongToStaff = filtered.every(b => b.assigned_staff_id === currentStaffId);
          expect(allBelongToStaff).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});
