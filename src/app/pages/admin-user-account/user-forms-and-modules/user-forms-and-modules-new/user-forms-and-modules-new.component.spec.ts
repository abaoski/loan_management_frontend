import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserFormsAndModulesNewComponent } from './user-forms-and-modules-new.component';

describe('UserFormsAndModulesNewComponent', () => {
  let component: UserFormsAndModulesNewComponent;
  let fixture: ComponentFixture<UserFormsAndModulesNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormsAndModulesNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserFormsAndModulesNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
