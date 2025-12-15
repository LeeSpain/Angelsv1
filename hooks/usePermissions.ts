
import { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { hasPermission, Permission } from '../config/permissions';

export const usePermissions = () => {
    const [userRole, setUserRole] = useState<UserRole>('carer'); // Default safe

    useEffect(() => {
        try {
            const savedUser = localStorage.getItem('angels_platform_user');
            if (savedUser) {
                const user: User = JSON.parse(savedUser);
                setUserRole(user.role);
            }
        } catch (e) {
            console.error("Failed to load user role for permissions");
        }
    }, []);

    const can = (permission: Permission): boolean => {
        return hasPermission(userRole, permission);
    };

    return { can, role: userRole };
};
