INSERT INTO roles (code, name, description)
VALUES
    ('OWNER', 'Organization Owner',
     'Primary organization owner'),

    ('ADMIN', 'Organization Admin',
     'Organization administration'),

    ('FINANCE_MANAGER', 'Finance Manager',
     'Financial review and approval'),

    ('ACCOUNTANT', 'Accountant',
     'Day-to-day financial operations'),

    ('VIEWER', 'Viewer',
     'Read-only financial access');

INSERT INTO permissions (code, description)
VALUES
    ('dashboard.view', 'View financial dashboard'),
    ('organization.manage', 'Manage organization settings'),
    ('members.invite', 'Invite organization members'),
    ('members.manage', 'Manage organization memberships'),
    ('roles.assign', 'Assign permitted organization roles'),
    ('subscription.manage', 'Manage subscription'),
    ('customers.manage', 'Manage customers'),
    ('vendors.manage', 'Manage vendors'),
    ('transactions.create', 'Create transactions'),
    ('transactions.view', 'View transactions'),
    ('invoices.create', 'Create invoices'),
    ('invoices.approve', 'Approve invoices'),
    ('expenses.create', 'Create expenses'),
    ('expenses.approve', 'Approve expenses'),
    ('payments.record', 'Record payments'),
    ('reports.view', 'View financial reports'),
    ('reports.export', 'Export financial reports'),
    ('budget.manage', 'Manage budgets'),
    ('ai.query', 'Use financial AI assistant'),
    ('audit.view', 'View audit logs');

-- Owner receives all organization permissions

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'OWNER';

-- Organization Admin

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'ADMIN'
AND p.code IN (
    'organization.manage',
    'members.invite',
    'members.manage',
    'roles.assign',
    'audit.view'
);

-- Finance Manager

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'FINANCE_MANAGER'
AND p.code IN (
    'dashboard.view',
    'customers.manage',
    'vendors.manage',
    'transactions.create',
    'transactions.view',
    'invoices.create',
    'invoices.approve',
    'expenses.create',
    'expenses.approve',
    'payments.record',
    'reports.view',
    'reports.export',
    'budget.manage',
    'ai.query',
    'audit.view'
);

-- Accountant

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'ACCOUNTANT'
AND p.code IN (
    'dashboard.view',
    'customers.manage',
    'vendors.manage',
    'transactions.create',
    'transactions.view',
    'invoices.create',
    'expenses.create',
    'payments.record',
    'reports.view',
    'reports.export',
    'ai.query'
);

-- Viewer

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.code = 'VIEWER'
AND p.code IN (
    'dashboard.view',
    'transactions.view',
    'reports.view',
    'ai.query'
);
