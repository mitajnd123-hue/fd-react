'use client';

import React, { createContext, useContext } from 'react';

const UserRoleContext = createContext<string>('guest');

export const useUserRole = () => useContext(UserRoleContext);

export const UserRoleProvider = ({
    children,
    role,
}: {
    children: React.ReactNode;
    role: string;
}) => {
    return (
        <UserRoleContext.Provider value={role}>
            {children}
        </UserRoleContext.Provider>
    );
};
