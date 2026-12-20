import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState } from '../components/ui/States';

describe('UI primitives', () => {
  it('renders Badge label for rolled_back and status values', () => {
    render(
      <div>
        <Badge value="healthy" />
        <Badge value="rolled_back" />
      </div>
    );
    expect(screen.getByText('Healthy')).toBeTruthy();
    expect(screen.getByText('Rolled back')).toBeTruthy();
  });

  it('calls Button onClick handler', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState and triggers CTA', () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        title="No services"
        description="Add one"
        actionLabel="Create"
        onAction={onAction}
      />
    );
    expect(screen.getByText('No services')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('renders ErrorState alert with retry', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Network down" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
