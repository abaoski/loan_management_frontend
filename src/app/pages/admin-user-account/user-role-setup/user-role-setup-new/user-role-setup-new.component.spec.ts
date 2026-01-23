import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRoleSetupNewComponent } from './user-role-setup-new.component';

describe('UserRoleSetupNewComponent', () => {
  let component: UserRoleSetupNewComponent;
  let fixture: ComponentFixture<UserRoleSetupNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRoleSetupNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRoleSetupNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
