'use client';

import React from 'react';
import QueryProvider from './QueryProvider';

const withQueryProvider = <P extends object>(Component: React.ComponentType<P>) => {
  const WrappedComponent: React.FC<P> = (props) => (
    <QueryProvider>
      <Component {...props} />
    </QueryProvider>
  );

  WrappedComponent.displayName = `withQueryProvider(${Component.displayName || Component.name || 'Component'})`;

  return WrappedComponent;
};

export default withQueryProvider;
