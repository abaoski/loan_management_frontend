import { UserRoles } from '../user/user-role';

export interface ManageUserAccount {
    id: string;
    code: string;
    name: string;
    username: string;
    password: string;
    type: number;
    level: number;
    status: string;
    user_sequence: number;
    // employee: IEmployee;
    userrole?: UserRoles;
}

export const ManageUserAccountColumns = [
    {
        columnDef: 'code',
        header: 'Code',
        cell: (element: ManageUserAccount) => element.code,
        type: 'String'
    },
    {
        columnDef: 'name',
        header: 'Name',
        cell: (element: ManageUserAccount) => element.name,
        type: 'String'
    },
    {
        columnDef: 'username',
        header: 'Username',
        cell: (element: ManageUserAccount) => element.username,
        type: 'String'
    },
    {
        columnDef: 'type',
        header: 'Type',
        cell: (element: ManageUserAccount) => element.type,
        type: 'EnumRoles'
    },
    {
        columnDef: 'level',
        header: 'Level',
        cell: (element: ManageUserAccount) => element.level,
        type: 'EnumLevels'
    },
    {
        columnDef: 'userrole',
        header: 'Roles',
        cell: (element: ManageUserAccount) => element.userrole?.name,
        type: 'String'
    },
    {
        columnDef: 'status',
        header: 'Status',
        cell: (element: ManageUserAccount) => element.status,
        type: 'Chip'
    },
    {
        columnDef: 'actions',
        header: 'Action',
        cell: () => '',
        type: 'Actions'
    }
];
