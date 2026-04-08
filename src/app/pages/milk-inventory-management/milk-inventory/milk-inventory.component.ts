import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InventoryApiService } from '../../../api/inventory/inventory.api.service';

@Component({
    selector: 'app-milk-inventory',
    standalone: true,
    imports: [CommonModule, ButtonModule],
    templateUrl: './milk-inventory.component.html',
    styleUrl: './milk-inventory.component.scss'
})
export class MilkInventoryComponent {
    readonly todayLabel = new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric'
    }).format(new Date());

    kpiCards: { label: string; value: string; hint: string; hintClass: string; icon: string; iconClass: string }[] = [];
    criticalAlerts: { id: string; batch: string; donor: string; status: string; value: string }[] = [];
    inventoryRows: { batchId: string; time: string; donor: string; initials: string; location: string; status: string; expiry: string }[] = [];

    storageCapacity: number = 78;
    recentActivities = [
        { type: 'person', color: 'green', message: 'Elena Rodriguez donation logged' },
        { type: 'droplet-solid', color: 'pink', message: 'Batch #B-8834 pasteurized' },
        { type: 'droplet-half', color: 'blue', message: 'Batch #B-9021 received' }
    ];

    constructor(private inventoryApiService: InventoryApiService) {
        this.loadDashboardData();
    }

    private loadDashboardData() {
        this.inventoryApiService.getDashboardData().subscribe((res: any) => {
            this.kpiCards = res.kpiCards;
            this.criticalAlerts = res.criticalAlerts;
            this.inventoryRows = res.inventoryRows;
        });
    }
}
