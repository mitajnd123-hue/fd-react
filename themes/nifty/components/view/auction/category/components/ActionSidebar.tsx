import React from 'react';
import Button from '@/themes/nifty/components/ui-element/Button';

interface ActionSidebarProps {
  mode: 'create' | 'update';
  isLoading: boolean;
  canSubmit: boolean;
  onSubmit: () => void;
  onCancel: () => void;
  label?: string;
}

const ActionSidebar: React.FC<ActionSidebarProps> = ({ mode, isLoading, canSubmit, onSubmit, onCancel, label }) => (
  <div className="card-body p-4">
    <div className="mb-4 pb-3 border-bottom">
      <span className="text-muted extra-small text-uppercase fw-bold">{mode === 'create' ? 'Create Mode' : 'Editing Mode'}</span>
      <div className={`fw-bold ${mode === 'create' ? 'text-success' : 'text-primary'} fs-5 mt-1`}>{label || (mode === 'create' ? 'New Category' : '')}</div>
    </div>
    <Button
      className="btn btn-primary w-100 py-3 mb-3 fw-bold rounded-3 shadow-none border-0"
      onClick={onSubmit}
      disabled={!canSubmit || isLoading}
    >
      {isLoading ? (
        <span className="spinner-border spinner-border-sm me-2"></span>
      ) : (
        <i className="pli-save-2 me-2"></i>
      )}
      {mode === 'create' ? 'Create' : 'Update Changes'}
    </Button>
    <Button
      className="btn btn-outline-light text-muted w-100 py-2 rounded-3 border-0 fw-medium"
      onClick={onCancel}
      disabled={isLoading}
    >
      Cancel & Discard
    </Button>
  </div>
);

export default ActionSidebar;
