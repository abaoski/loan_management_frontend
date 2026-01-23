export interface UserFormsAndModules {
    id: string;
    code: string;
    sequence: number;
    name: string;
    parent_form: string;
    form: string;
    description: string;
}

export const UserFormsAndModulesColumn = [
    {
        columnDef: 'code',
        header: 'Code',
        cell: (element: UserFormsAndModules) => element.code,
        type: 'String'
    },
    {
        columnDef: 'name',
        header: 'Name',
        cell: (element: UserFormsAndModules) => element.name,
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
    },
    {
        columnDef: 'description',
        header: 'Description',
        cell: (element: UserFormsAndModules) => element.description,
        type: 'String'
    },
    {
        columnDef: 'actions',
        header: 'Actions',
        cell: () => '',
        type: 'Actions'
    }
];
