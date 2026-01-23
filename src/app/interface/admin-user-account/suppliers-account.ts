export interface SuppliersAccount {
    id: string;
    supplier_name: string;
    supplier_address: string;
    supplier_contact_no: string;
    status: string;
}

export const SuppliersAccountColumn = [
    {
        columnDef: 'supplier_name',
        header: 'Supplier Name',
        cell: (element: SuppliersAccount) => element.supplier_name,
        type: 'String'
    },
    {
        columnDef: 'supplier_address',
        header: 'Supplier Address',
        cell: (element: SuppliersAccount) => element.supplier_address,
        type: 'String'
    },
    {
        columnDef: 'supplier_contact_no',
        header: 'Supplier Contact No',
        cell: (element: SuppliersAccount) => element.supplier_contact_no,
        type: 'String'
    },
    {
        columnDef: 'status',
        header: 'Status',
        cell: (element: SuppliersAccount) => element.status,
        type: 'Boolean'
    },
    {
        columnDef: 'actions',
        header: 'Actions',
        cell: () => '',
        type: 'Actions'
    }
];
