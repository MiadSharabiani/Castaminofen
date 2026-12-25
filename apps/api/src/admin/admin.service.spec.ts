import { describe, expect, it, vi } from 'vitest';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';

describe('AdminService identity', () => {
  it('returns only global administrator role keys for the signed-in account', async () => {
    const prisma = {
      platformSetting: { findUnique: vi.fn().mockResolvedValue(null) },
      user: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'user-1',
          email: 'owner@example.test',
          profile: { displayName: 'Platform Owner', handle: 'owner' },
          globalRoles: [{ role: { key: 'SUPER_ADMIN', name: 'Super administrator' } }],
        }),
      },
    };
    const service = new AdminService(prisma as never);
    await expect(service.getAdminIdentity('user-1')).resolves.toEqual({
      id: 'user-1',
      email: 'owner@example.test',
      profile: { displayName: 'Platform Owner', handle: 'owner' },
      roles: ['SUPER_ADMIN'],
      canManageAppearance: true,
    });
    expect(prisma.user.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'user-1', status: 'ACTIVE', deletedAt: null },
    }));
  });

  it('does not expose administrator identity for a missing or inactive account', async () => {
    const prisma = { user: { findFirst: vi.fn().mockResolvedValue(null) } };
    const service = new AdminService(prisma as never);
    await expect(service.getAdminIdentity('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('AdminService administrator protection', () => {
  it('prevents a Platform Admin from suspending another platform administrator', async () => {
    const prisma = {
      userRole: { findMany: vi.fn().mockResolvedValue([{ role: { key: 'PLATFORM_ADMIN' } }]) },
      user: { findFirst: vi.fn().mockResolvedValue({ id: 'target', status: 'ACTIVE', globalRoles: [{ role: { key: 'PLATFORM_ADMIN', scope: 'GLOBAL' } }] }) },
      $transaction: vi.fn(),
    };
    const service = new AdminService(prisma as never);
    await expect(service.setUserStatus('actor', 'target', 'SUSPENDED', 'test')).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});


describe('AdminService delegated section-heading settings', () => {
  it('allows a granted user to update only a supported section-heading style', async () => {
    const prisma = {
      userRole: { findMany: vi.fn().mockResolvedValue([]) },
      platformSetting: {
        findUnique: vi.fn().mockResolvedValue({ value: ['delegated-user'] }),
        upsert: vi.fn().mockResolvedValue({ key: 'ui.sectionHeading', value: { style: 'glass' } }),
      },
      auditLog: { create: vi.fn().mockResolvedValue({ id: 'audit-1' }) },
    };
    const service = new AdminService(prisma as never);
    await expect(service.updateSetting('delegated-user', 'ui.sectionHeading', { style: 'glass', ignored: true })).resolves.toMatchObject({
      key: 'ui.sectionHeading', value: { style: 'glass' },
    });
    expect(prisma.platformSetting.upsert).toHaveBeenCalledWith(expect.objectContaining({
      where: { key: 'ui.sectionHeading' },
      create: expect.objectContaining({ value: { style: 'glass' } }),
      update: expect.objectContaining({ value: { style: 'glass' } }),
    }));
  });

  it('rejects delegated users attempting to update unrelated settings or invalid styles', async () => {
    const prisma = {
      userRole: { findMany: vi.fn().mockResolvedValue([]) },
      platformSetting: { findUnique: vi.fn().mockResolvedValue({ value: ['delegated-user'] }), upsert: vi.fn() },
    };
    const service = new AdminService(prisma as never);
    await expect(service.updateSetting('delegated-user', 'ui.navigation', {})).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.updateSetting('delegated-user', 'ui.sectionHeading', { style: 'script-injection' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.platformSetting.upsert).not.toHaveBeenCalled();
  });
});
