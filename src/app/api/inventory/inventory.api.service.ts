import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

export interface MilkUnit {
    id: string;
    batchId: string;
    donorName: string;
    donorInitials: string;
    volumeMl: number;
    expressionDate: Date;
    expirationDate: Date;
    storageLocation: string;
    labResult: 'Pasteurized' | 'Raw' | 'Processing';
    testingStatus: 'Passed' | 'Pending' | 'Failed';
    status: 'Available' | 'Reserved' | 'Issued' | 'Expired' | 'Discarded';
}

@Injectable({
    providedIn: 'root'
})
export class InventoryApiService {
    private mockInventory: MilkUnit[] = [
        {
            id: '1',
            batchId: 'B-9021',
            donorName: 'Elena Rodriguez',
            donorInitials: 'ER',
            volumeMl: 180,
            expressionDate: new Date('2026-03-26T03:30:00'),
            expirationDate: new Date('2026-03-28T00:00:00'),
            storageLocation: 'Central Hub',
            labResult: 'Pasteurized',
            testingStatus: 'Passed',
            status: 'Available'
        },
        {
            id: '2',
            batchId: 'B-8834',
            donorName: 'Sarah Jenkins',
            donorInitials: 'SJ',
            volumeMl: 210,
            expressionDate: new Date('2026-03-26T11:15:00'),
            expirationDate: new Date('2026-03-30T00:00:00'),
            storageLocation: 'East Side Clinic',
            labResult: 'Pasteurized',
            testingStatus: 'Passed',
            status: 'Available'
        },
        {
            id: '3',
            batchId: 'B-9102',
            donorName: 'Maya Kapoor',
            donorInitials: 'MK',
            volumeMl: 500,
            expressionDate: new Date('2026-03-26T13:45:00'),
            expirationDate: new Date('2026-04-10T00:00:00'),
            storageLocation: 'Central Hub',
            labResult: 'Raw',
            testingStatus: 'Pending',
            status: 'Available'
        },
        {
            id: '4',
            batchId: 'B-9214',
            donorName: 'Jessica Brown',
            donorInitials: 'JB',
            volumeMl: 500,
            expressionDate: new Date('2026-03-27T08:00:00'),
            expirationDate: new Date('2026-04-12T00:00:00'),
            storageLocation: 'North Side Hub',
            labResult: 'Pasteurized',
            testingStatus: 'Passed',
            status: 'Available'
        },
        {
            id: '5',
            batchId: 'B-9277',
            donorName: 'Linda Walker',
            donorInitials: 'LW',
            volumeMl: 500,
            expressionDate: new Date('2026-03-27T10:00:00'),
            expirationDate: new Date('2026-04-16T00:00:00'),
            storageLocation: 'Central Hub',
            labResult: 'Pasteurized',
            testingStatus: 'Passed',
            status: 'Reserved'
        },
        {
            id: '6',
            batchId: 'B-9301',
            donorName: 'Alice White',
            donorInitials: 'AW',
            volumeMl: 500,
            expressionDate: new Date('2026-03-27T12:30:00'),
            expirationDate: new Date('2026-04-20T00:00:00'),
            storageLocation: 'North Side Hub',
            labResult: 'Pasteurized',
            testingStatus: 'Passed',
            status: 'Available'
        }
    ];

    constructor(private http: HttpClient) {}

    findAll(): Observable<MilkUnit[]> {
        const active = this.mockInventory.filter((u) => u.status === 'Available' || u.status === 'Reserved');
        return of(active).pipe(delay(300));
    }

    findById(id: string): Observable<MilkUnit | undefined> {
        return of(this.mockInventory.find((u) => u.id === id || u.batchId === id)).pipe(delay(250));
    }

    create(data: Partial<MilkUnit>): Observable<MilkUnit> {
        const newUnit: MilkUnit = {
            id: `UNIT-${Math.floor(Math.random() * 10000)}`,
            batchId: `B-${Math.floor(Math.random() * 9000 + 1000)}`,
            donorName: data.donorName || 'Unknown Donor',
            donorInitials: data.donorInitials || 'UD',
            volumeMl: data.volumeMl || 0,
            expressionDate: data.expressionDate || new Date(),
            expirationDate: data.expirationDate || new Date(),
            storageLocation: data.storageLocation || 'Unassigned',
            labResult: 'Raw',
            testingStatus: 'Pending',
            status: 'Available',
            ...data
        } as MilkUnit;

        this.mockInventory.push(newUnit);
        return of(newUnit).pipe(delay(350));
    }

    update(id: string, data: Partial<MilkUnit>): Observable<MilkUnit> {
        const idx = this.mockInventory.findIndex((u) => u.id === id || u.batchId === id);
        if (idx === -1) {
            throw new Error('Unit not found');
        }

        this.mockInventory[idx] = { ...this.mockInventory[idx], ...data };
        return of(this.mockInventory[idx]).pipe(delay(300));
    }

    delete(id: string): Observable<boolean> {
        const idx = this.mockInventory.findIndex((u) => u.id === id || u.batchId === id);
        if (idx === -1) {
            return of(false);
        }

        this.mockInventory.splice(idx, 1);
        return of(true).pipe(delay(250));
    }

    getDashboardData(): Observable<{
        kpiCards: { label: string; value: string; hintHighlight: string; hintText: string; hintClass: string; icon: string; iconClass: string }[];
        criticalAlerts: { id: string; batch: string; donor: string; status: string; value: string }[];
        inventoryRows: { batchId: string; time: string; donor: string; initials: string; location: string; status: string; expiry: string }[];
    }> {
        return this.findAll().pipe(
            map((units) => {
                const totalVolume = units.reduce((sum, u) => sum + u.volumeMl, 0);
                const pendingTests = units.filter((u) => u.testingStatus === 'Pending').length;
                const expiringSoon = units.filter((u) => (u.expirationDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 7).length;

                const kpiCards = [
                    { label: 'Total Stock', value: `${totalVolume.toLocaleString()} ml`, hintHighlight: '+12%', hintText: ' vs last month', hintClass: 'positive', icon: 'box', iconClass: 'pink' },
                    { label: 'Expiring Soon (7D)', value: `${expiringSoon}`, hintHighlight: 'Requires Priority Processing', hintText: '', hintClass: 'danger', icon: 'calendar', iconClass: 'rose' },
                    { label: 'Pending Tests', value: `${pendingTests}`.padStart(2, '0'), hintHighlight: '', hintText: 'Avg. Turnaround: 24h', hintClass: '', icon: 'microscope', iconClass: 'orange' },
                    { label: 'Avg. Temperature', value: '-22.4°C', hintHighlight: 'Within safety range', hintText: '', hintClass: 'positive', icon: 'beaker', iconClass: 'blue' }
                ];

                const criticalAlerts = units
                    .slice()
                    .sort((a, b) => a.expirationDate.getTime() - b.expirationDate.getTime())
                    .slice(0, 2)
                    .map((u) => ({
                        id: `ID #${u.batchId}`,
                        batch: `Batch #${u.batchId}-X`,
                        donor: `Donor: ${u.donorName} • ${u.volumeMl}ml`,
                        status: 'Expiring in',
                        value: this.formatExpiry(u.expirationDate)
                    }));

                const inventoryRows = units.map((u) => ({
                    batchId: u.expressionDate.toLocaleDateString('en-US'),
                    time: u.expressionDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
                    donor: u.donorName,
                    initials: u.donorInitials,
                    location: u.storageLocation,
                    status: u.testingStatus === 'Passed' ? 'Confirmed' : u.testingStatus === 'Pending' ? 'Completed' : 'No-show',
                    expiry: u.status === 'Reserved' ? '-' : 'Requires extra cooling pack for transport.'
                }));

                return { kpiCards, criticalAlerts, inventoryRows };
            }),
            delay(250)
        );
    }

    private formatExpiry(expirationDate: Date): string {
        const diffHours = Math.max(1, Math.round((expirationDate.getTime() - Date.now()) / (1000 * 60 * 60)));
        if (diffHours < 24) return `${diffHours} hours`;
        const days = Math.round(diffHours / 24);
        return `${days} days`;
    }
}
