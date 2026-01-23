import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserFormsAndModules, UserFormsAndModulesColumn } from '../../../../interface/admin-user-account/user-forms-and-modules';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subscription } from 'rxjs';
import { UserFormsAndModuleApi } from '../../../../api/admin-user-account/user-forms-and-module.service';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { UserAvailableForms } from '../../../../interface/admin-user-account/user-role-setup';

@Component({
    selector: 'app-user-role-setup-form-dialog',
    imports: [CommonModule, TableModule, ProgressBarModule, ButtonModule, ToggleButtonModule, ToastModule, TooltipModule, ConfirmDialogModule],
    templateUrl: './user-role-setup-form-dialog.component.html',
    styleUrl: './user-role-setup-form-dialog.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class UserRoleSetupFormDialogComponent extends EntryPageComponent implements OnInit {
    tblDColumns = UserAvailableForms;
    tblDColumnDef = UserAvailableForms.map((c) => c.columnDef);
    tblDData: UserFormsAndModules[] = [];
    tblDSelect: UserFormsAndModules[] = [];

    mode = 'list';

    fetching = false;

    mySub!: Subscription;

    actionsFrozen: boolean = false;

    constructor(
        private userFormsAndModulesConnection: UserFormsAndModuleApi,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        protected confirmationService: ConfirmationService,
        dialogService: DialogService,
        @Optional() public config?: DynamicDialogConfig,
        @Optional() private dialogRef?: DynamicDialogRef
    ) {
        super(router, activeRoute, messageService, dialogService);

        this.mySub = new Subscription();
    }

    ngOnInit(): void {
        this.onFetchApiData();
        if (this.config?.data) {
            this.mode = this.config.data.mode || 'manage';
        }
    }

    onFetchApiData() {
        this.fetching = true;
        this.mySub = this.userFormsAndModulesConnection.findAll().subscribe({
            next: (res) => {
                this.tblDData = <UserFormsAndModules[]>res;
            },
            error: (err) => {
                console.error('Error fetching data:', err);
                this.fetching = false;
            },
            complete: () => {
                this.fetching = false;
            }
        });
    }

    confirmSelection() {
        if (this.dialogRef) {
            this.dialogRef.close([...this.tblDSelect]);
        }
    }
}
