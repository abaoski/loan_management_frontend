import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRoleSetupAvailableFormsComponent } from './user-role-setup-available-forms.component';

describe('UserRoleSetupAvailableFormsComponent', () => {
  let component: UserRoleSetupAvailableFormsComponent;
  let fixture: ComponentFixture<UserRoleSetupAvailableFormsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRoleSetupAvailableFormsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRoleSetupAvailableFormsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
