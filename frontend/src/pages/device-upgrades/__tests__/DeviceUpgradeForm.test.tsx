import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DeviceUpgradeForm } from '../DeviceUpgradeForm';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useDeviceUpgrades', () => ({
  useDeviceUpgradeById: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        deviceId: 1,
        accessoryId: 1,
        operationType: 'REPLACE',
        originalAccessoryId: 2,
        quantity: 1,
        note: '升级内存',
        createdAt: '2026-04-10 14:30:00',
        updatedAt: '2026-04-10 14:30:00',
      },
    },
    isLoading: false,
  })),
  useCreateDeviceUpgrade: vi.fn(() => ({
    mutateAsync: vi.fn(),
    isPending: false,
  })),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useHistory: () => ({ push: vi.fn() }),
  };
});

describe('DeviceUpgradeForm Page', () => {
  it('should render create mode title', () => {
    render(<BrowserRouter><DeviceUpgradeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('新建设备升级')).toBeInTheDocument();
  });

  it('should render deviceId field', () => {
    render(<BrowserRouter><DeviceUpgradeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('设备ID')).toBeInTheDocument();
  });

  it('should render operation type field', () => {
    render(<BrowserRouter><DeviceUpgradeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('操作类型')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><DeviceUpgradeForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });
});
