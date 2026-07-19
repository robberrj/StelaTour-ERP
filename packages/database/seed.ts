import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Modules and actions for permissions
const MODULES = [
  'dashboard',
  'crm',
  'clients',
  'leads',
  'sales',
  'reservations',
  'quotes',
  'contracts',
  'products',
  'suppliers',
  'financial',
  'accounts_payable',
  'accounts_receivable',
  'cash_register',
  'bank_accounts',
  'commissions',
  'goals',
  'reports',
  'users',
  'settings',
  'audit_logs',
  'network',
  'backup',
  'notifications',
];

const ACTIONS = ['view', 'create', 'edit', 'delete'];

// Role permission mappings: role -> module -> actions
const ROLE_PERMISSIONS: Record<string, Record<string, string[]>> = {
  Administrador: Object.fromEntries(
    MODULES.map((m) => [m, ['view', 'create', 'edit', 'delete']])
  ),
  Gerente: Object.fromEntries(
    MODULES.map((m) => {
      if (['settings', 'backup', 'network', 'audit_logs'].includes(m)) {
        return [m, ['view']];
      }
      return [m, ['view', 'create', 'edit', 'delete']];
    })
  ),
  Financeiro: {
    dashboard: ['view'],
    financial: ['view', 'create', 'edit', 'delete'],
    accounts_payable: ['view', 'create', 'edit', 'delete'],
    accounts_receivable: ['view', 'create', 'edit', 'delete'],
    cash_register: ['view', 'create', 'edit', 'delete'],
    bank_accounts: ['view', 'create', 'edit', 'delete'],
    sales: ['view'],
    clients: ['view'],
    commissions: ['view'],
    reports: ['view', 'create'],
    notifications: ['view'],
  },
  Vendedor: {
    dashboard: ['view'],
    crm: ['view', 'create', 'edit'],
    clients: ['view', 'create', 'edit'],
    leads: ['view', 'create', 'edit'],
    sales: ['view', 'create', 'edit'],
    reservations: ['view', 'create', 'edit'],
    quotes: ['view', 'create', 'edit'],
    contracts: ['view', 'create'],
    products: ['view'],
    suppliers: ['view'],
    commissions: ['view'],
    goals: ['view'],
    notifications: ['view'],
  },
};

async function main() {
  console.log('🌱 Seeding database...');

  // Create default company
  const company = await prisma.company.upsert({
    where: { cnpj: '00.000.000/0001-00' },
    update: {},
    create: {
      name: 'StelaTour',
      cnpj: '00.000.000/0001-00',
      email: 'contato@stelatour.com',
      phone: '(11) 99999-9999',
      address: 'Av. Paulista, 1000',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
    },
  });
  console.log(`✅ Company: ${company.name} (${company.id})`);

  // Create permissions
  const permissions: Record<string, { id: string }> = {};
  for (const module of MODULES) {
    for (const action of ACTIONS) {
      const perm = await prisma.permission.upsert({
        where: {
          companyId_module_action: {
            companyId: company.id,
            module,
            action,
          },
        },
        update: {},
        create: {
          companyId: company.id,
          module,
          action,
          description: `${action.toUpperCase()} ${module}`,
        },
      });
      permissions[`${module}:${action}`] = { id: perm.id };
    }
  }
  console.log(`✅ Created ${Object.keys(permissions).length} permissions`);

  // Create roles
  const roles: Record<string, { id: string }> = {};
  for (const [roleName, modulePerms] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.upsert({
      where: {
        companyId_name: { companyId: company.id, name: roleName },
      },
      update: {},
      create: {
        companyId: company.id,
        name: roleName,
        description: `${roleName} role`,
        isSystem: true,
      },
    });
    roles[roleName] = { id: role.id };

    // Assign permissions
    for (const [module, actions] of Object.entries(modulePerms)) {
      for (const action of actions) {
        const permKey = `${module}:${action}`;
        const perm = permissions[permKey];
        if (perm) {
          await prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId: role.id,
                permissionId: perm.id,
              },
            },
            update: {},
            create: {
              roleId: role.id,
              permissionId: perm.id,
            },
          });
        }
      }
    }
  }
  console.log(`✅ Created ${Object.keys(roles).length} roles`);

  // Create default admin user
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: {
      companyId_username: { companyId: company.id, username: 'admin' },
    },
    update: {},
    create: {
      companyId: company.id,
      name: 'Administrador',
      email: 'admin@stelatour.com',
      username: 'admin',
      password: passwordHash,
      isActive: true,
    },
  });

  // Assign admin role to admin user
  if (roles['Administrador']) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: admin.id,
          roleId: roles['Administrador'].id,
        },
      },
      update: {},
      create: {
        userId: admin.id,
        roleId: roles['Administrador'].id,
      },
    });
  }
  console.log(`✅ Admin user: admin / admin123 (${admin.id})`);

  // Create default system configs
  const defaultConfigs: Record<string, string> = {
    company_name: 'StelaTour',
    company_cnpj: '00.000.000/0001-00',
    company_email: 'contato@stelatour.com',
    company_phone: '(11) 99999-9999',
    default_currency: 'BRL',
    date_format: 'DD/MM/YYYY',
    timezone: 'America/Sao_Paulo',
    app_mode: 'server',
    theme: 'light',
    backup_auto: 'true',
    backup_time: '02:00',
    language: 'pt-BR',
  };

  for (const [key, value] of Object.entries(defaultConfigs)) {
    await prisma.systemConfig.upsert({
      where: {
        companyId_key: { companyId: company.id, key },
      },
      update: {},
      create: {
        companyId: company.id,
        key,
        value,
      },
    });
  }
  console.log(`✅ Created ${Object.keys(defaultConfigs).length} system configs`);

  // Create default themes
  const themes = [
    {
      name: 'StelaTour Light',
      isDark: false,
      primaryColor: '#1976d2',
      secondaryColor: '#dc004e',
      accentColor: '#ff9800',
      background: '#f5f5f5',
      surface: '#ffffff',
      text: '#212121',
    },
    {
      name: 'StelaTour Dark',
      isDark: true,
      primaryColor: '#90caf9',
      secondaryColor: '#f48fb1',
      accentColor: '#ffb74d',
      background: '#121212',
      surface: '#1e1e1e',
      text: '#ffffff',
    },
  ];

  for (const theme of themes) {
    await prisma.theme.upsert({
      where: { name: theme.name },
      update: {},
      create: theme,
    });
  }
  console.log(`✅ Created ${themes.length} themes`);

  console.log('\n🎉 Seed completed successfully!');
  console.log('   Login: admin / admin123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
