import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageUserAccountListComponent } from './manage-user-account-list.component';

describe('ManageUserAccountListComponent', () => {
  let component: ManageUserAccountListComponent;
  let fixture: ComponentFixture<ManageUserAccountListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageUserAccountListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageUserAccountListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
