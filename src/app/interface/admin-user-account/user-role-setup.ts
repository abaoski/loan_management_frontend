import { UserRolesForms } from '../user/user-roles-forms';
import { UserFormsAndModules } from './user-forms-and-modules';

export const UserAvailableForms = [
    {
        columnDef: 'code',
        header: 'Code',
        cell: (element: UserFormsAndModules) => element.code,
        type: 'String'
    },
    {
        columnDef: 'parent_form',
        header: 'Parent Form',
        cell: (element: UserFormsAndModules) => element.parent_form,
        type: 'String'
    },
    {
        columnDef: 'form',
        header: 'Form Name',
        cell: (element: UserFormsAndModules) => element.form,
        type: 'String'
    }
];

export const UserSelectedFormAndModule = [
    {
        columnDef: 'parent_form',
        header: 'Parent Form',
        cell: (element: UserRolesForms) => element.userform?.parent_form,
        type: 'String'
    },
    {
        columnDef: 'form',
        header: 'Form Name',
        cell: (element: UserRolesForms) => element.userform?.form,
        type: 'String'
    },
    {
        columnDef: 'description',
        header: 'Description',
        cell: (element: UserRolesForms) => element.userform?.description,
        type: 'String'
    },
    {
        columnDef: 'actions',
        header: 'Actions',
        cell: () => '',
        type: 'Actions'
    }
];
