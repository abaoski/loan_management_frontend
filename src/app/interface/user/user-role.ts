import { UserRolesForms } from './user-roles-forms';

export interface UserRoles {
    id?: string;
    code?: string;
    sequence?: number;
    name?: string;
    description?: string;
    userroleform?: UserRolesForms[];
}

export const UserRolesColumn = [
    {
        columnDef: 'code',
        header: 'Code',
        cell: (element: UserRoles) => element.code,
        type: 'String'
    },
    {
        columnDef: 'name',
        header: 'Name',
        cell: (element: UserRoles) => element.name,
        type: 'String'
    },
    {
        columnDef: 'description',
        header: 'Description',
        cell: (element: UserRoles) => element.description,
        type: 'String'
    },
    {
        columnDef: 'actions',
        header: 'Actions',
        cell: () => '',
        type: 'Actions'
    }
];
