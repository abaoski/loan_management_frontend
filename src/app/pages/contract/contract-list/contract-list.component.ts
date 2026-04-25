import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogService } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../layout/base/entry-page.component';
import { ContractApiService } from '../../../api/contract/contract.api.service';
import { IContract } from '../../../interface/contract/contract';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-contract-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, ToastModule, TagModule, TooltipModule],
    templateUrl: './contract-list.component.html',
    styleUrl: './contract-list.component.scss',
    providers: [MessageService, DialogService]
})
export class ContractListComponent extends EntryPageComponent implements OnInit {
    contracts: IContract[] = [];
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
        this.loadContracts();
    }

    async loadContracts() {
        this.loading = true;
        try {
            this.contracts = await firstValueFrom(this.contractApi.findAll()) as IContract[];
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to load contracts.' });
        } finally {
            this.loading = false;
        }
    }

    onCreateContract() {
        this.router.navigate(['create'], { relativeTo: this.activeRoute });
    }

    onViewDetail(contract: IContract) {
        this.router.navigate([contract.id], { relativeTo: this.activeRoute });
    }

    onEditContract(contract: IContract) {
        this.router.navigate([contract.id, 'edit'], { relativeTo: this.activeRoute });
    }

    async onArchive(contract: IContract) {
        try {
            await firstValueFrom(this.contractApi.archive(contract.id));
            this.messageBox.add({ severity: 'success', summary: 'Success', detail: `${contract.name} archived.` });
            this.loadContracts();
        } catch (err: any) {
            this.messageBox.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to archive contract.' });
        }
    }

    getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' | 'contrast' {
        return status === 'Active' ? 'success' : 'secondary';
    }
}
