import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { IContract } from '../../../interface/contract/contract';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-contract-detail',
    standalone: true,
    imports: [CommonModule, CardModule, ButtonModule, TagModule, ToastModule],
    templateUrl: './contract-detail.component.html',
    styleUrl: './contract-detail.component.scss',
    providers: [MessageService, DialogService]
})
export class ContractDetailComponent extends EntryPageComponent implements OnInit {
    contract: IContract | null = null;
    loading = false;

    constructor(
        private contractApi: ContractApiService,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService
    ) {
        super(router, activeRoute, messageService, dialogService);
    }

    ngOnInit(): void {
        const id = this.activeRoute.snapshot.paramMap.get('id');
        if (id) this.loadContract(id);
    }

    async loadContract(id: string) {
        this.loading = true;
        try {
            this.contract = await firstValueFrom(this.contractApi.findOneById(id)) as IContract;
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load contract.' });
        } finally {
            this.loading = false;
        }
    }

    onBack() {
        this.router.navigate(['../'], { relativeTo: this.activeRoute });
    }

    override onEdit() {
        this.router.navigate(['../edit'], { relativeTo: this.activeRoute });
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'secondary';
    }
}
