import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { BorrowerApiService } from '../../../api/borrower/borrower.api.service';
import { IBorrower } from '../../../interface/borrower/borrower';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-borrower-detail',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, TagModule, ToastModule],
    templateUrl: './borrower-detail.component.html',
    styleUrl: './borrower-detail.component.scss',
    providers: [MessageService, DialogService]
})
export class BorrowerDetailComponent extends EntryPageComponent implements OnInit {
    borrower: IBorrower | null = null;
    loans: any[] = [];
    loading = false;

    constructor(
        private borrowerApi: BorrowerApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        const id = this.activeRoute.snapshot.paramMap.get('id');
        if (id) this.loadBorrower(id);
    }

    async loadBorrower(id: string) {
        this.loading = true;
        try {
            const data = await firstValueFrom(this.borrowerApi.findOneById(id)) as any;
            this.borrower = data;
            this.loans = data.loans || [];
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load borrower.' });
        } finally {
            this.loading = false;
        }
    }

    onBack() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'danger';
    }
}
