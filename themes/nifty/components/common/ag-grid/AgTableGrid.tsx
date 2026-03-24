'use client';

import React from 'react';
import { AgGridReact, AgGridReactProps } from 'ag-grid-react';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import { ensureAgGridSetup } from './setup';

ensureAgGridSetup();

export type AgTableGridRef<TData = unknown> = AgGridReact<TData>;

export interface AgTableGridProps<TData = unknown> {
  gridRef?: React.RefObject<AgGridReact<TData> | null>;
  rowData: TData[];
  columnDefs: AgGridReactProps<TData>['columnDefs'];
  defaultColDef?: AgGridReactProps<TData>['defaultColDef'];
  isLoading?: boolean;
  height?: number | string;
  className?: string;
  gridProps?: Omit<AgGridReactProps<TData>, 'rowData' | 'columnDefs' | 'defaultColDef'>;
}

const AgTableGrid = <TData,>({
  gridRef,
  rowData,
  columnDefs,
  defaultColDef,
  isLoading = false,
  height = 600,
  className = 'ag-theme-quartz',
  gridProps,
}: AgTableGridProps<TData>) => {
  const shouldUseFixedHeight = rowData.length >= 10;

  return (
    <div
      style={{
        height: shouldUseFixedHeight ? height : 'auto',
        width: '100%',
        position: 'relative',
      }}
      className={className}
    >
      {isLoading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.6)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          <BallSpinLoading />
        </div>
      )}

      <AgGridReact
        ref={gridRef}
        theme="legacy"
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        {...gridProps}
        domLayout={shouldUseFixedHeight ? gridProps?.domLayout : 'autoHeight'}
      />
    </div>
  );
};

export default AgTableGrid;
