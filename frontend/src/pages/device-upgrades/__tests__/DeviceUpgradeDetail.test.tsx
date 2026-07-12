import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DeviceUpgradeDetail } from '../DeviceUpgradeDetail';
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
        note: '升级内存，从8G替换为16G',
        createdAt: '2026-04-10 14:30:00',
        updatedAt: '2026-04-10 14:30:00',
      },
    },
    isLoading: false,
  })),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
    useHistory: () => ({ push: vi.fn() }),
  };
});

describe('DeviceUpgradeDetail Page', () => {
  it('should render back button', () => {
    render(<BrowserRouter><DeviceUpgradeDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });

  it('should render operation type', () => {
    render(<BrowserRouter><DeviceUpgradeDetail id="1" /></BrowserRouter>);
    expect(screen.getAllByText('替换').length).toBeGreaterThan(0);
  });

  it('should render quantity label', () => {
    render(<BrowserRouter><DeviceUpgradeDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('数量')).toBeInTheDocument();
  });

  it('should render note', () => {
    render(<BrowserRouter><DeviceUpgradeDetail id="1" /></BrowserRouter>);
    expect(screen.getByText('升级内存，从8G替换为16G')).toBeInTheDocument();
  });
});
