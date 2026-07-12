import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ApplyForm } from '../ApplyForm';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../../hooks/useApplications', () => ({
  useCreateApplication: vi.fn(() => ({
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

describe('ApplyForm Page', () => {
  it('should render create mode title', () => {
    render(<BrowserRouter><ApplyForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('新建申请')).toBeInTheDocument();
  });

  it('should render apply type field', () => {
    render(<BrowserRouter><ApplyForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('申请类型')).toBeInTheDocument();
  });

  it('should render description field', () => {
    render(<BrowserRouter><ApplyForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('申请说明')).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<BrowserRouter><ApplyForm mode="create" /></BrowserRouter>);
    expect(screen.getByText('返回')).toBeInTheDocument();
  });
});
