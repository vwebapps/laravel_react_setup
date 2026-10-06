<?php

return [

    /*
    | Authenticated users only (no specific permission).
    */
    '_auth_only' => [
        'admin/user',
        'admin/update-profile',
        'admin/update-password',
        'admin/logout',
        'admin/get-dashboard-data',
    ],

    // Staff
    'admin/get-users' => ['*', 'user.view'],
    'admin/get-user-details/{user_id}' => ['*', 'user.view'],
    'admin/save-user' => ['*', 'user.create', 'user.edit'],
    'admin/delete-user/{user_id}' => ['*', 'user.delete'],
    
    // Roles & permissions
    'admin/get-role-options' => ['*', 'employee.view', 'employee.create', 'employee.edit', 'role_and_permissions.management'],
    'admin/get-permissions' => ['*', 'role_and_permissions.management'],
    'admin/get-role-and-permissions' => ['*', 'role_and_permissions.management'],
    'admin/save-role' => ['*', 'role_and_permissions.management'],
    'admin/assign-roles' => ['*', 'role_and_permissions.management'],
    'admin/delete-role/{id}' => ['*', 'role_and_permissions.management'],

    // App settings
    'admin/get-app-settings' => ['*', 'app_settings.management'],
    'admin/get-app-settings-from-cache' => ['*', 'app_settings.management'],
    'admin/save-app-settings' => ['*', 'app_settings.management'],
    'admin/clear-cache' => ['*', 'app_settings.management'],
];
