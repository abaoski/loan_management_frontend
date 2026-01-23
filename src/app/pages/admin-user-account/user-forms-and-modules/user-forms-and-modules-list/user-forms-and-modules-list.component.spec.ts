import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserFormsAndModulesListComponent } from './user-forms-and-modules-list.component';

describe('UserFormsAndModulesListComponent', () => {
  let component: UserFormsAndModulesListComponent;
  let fixture: ComponentFixture<UserFormsAndModulesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormsAndModulesListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserFormsAndModulesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
