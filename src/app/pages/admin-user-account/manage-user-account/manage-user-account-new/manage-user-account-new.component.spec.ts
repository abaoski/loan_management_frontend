import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageUserAccountNewComponent } from './manage-user-account-new.component';

describe('ManageUserAccountNewComponent', () => {
  let component: ManageUserAccountNewComponent;
  let fixture: ComponentFixture<ManageUserAccountNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageUserAccountNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageUserAccountNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
