import {
    ComponentFixture,
    TestBed
} from '@angular/core/testing';

import {
    DynamicDialogConfig,
    DynamicDialogRef
} from 'primeng/dynamicdialog';

import { AppointmentNewComponent } from './appointment-new.component';

describe('AppointmentNewComponent', () => {
  let component: AppointmentNewComponent;
  let fixture: ComponentFixture<AppointmentNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentNewComponent],
      providers: [
        {
          provide: DynamicDialogRef,
          useValue: {
            close: jasmine.createSpy('close')
          }
        },
        {
          provide: DynamicDialogConfig,
          useValue: {
            data: {}
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppointmentNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});