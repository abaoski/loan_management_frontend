import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRoleSetupListComponent } from './user-role-setup-list.component';

describe('UserRoleSetupListComponent', () => {
  let component: UserRoleSetupListComponent;
  let fixture: ComponentFixture<UserRoleSetupListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRoleSetupListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserRoleSetupListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
