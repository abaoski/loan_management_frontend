import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserRoleSetupFormDialogComponent } from './user-role-setup-form-dialog.component';

describe('UserRoleSetupFormDialogComponent', () => {
    let component: UserRoleSetupFormDialogComponent;
    let fixture: ComponentFixture<UserRoleSetupFormDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [UserRoleSetupFormDialogComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(UserRoleSetupFormDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
