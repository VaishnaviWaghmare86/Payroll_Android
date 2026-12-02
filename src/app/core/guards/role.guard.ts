import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { canAccessRoute } from '../enums/roles.enum';

/**
 * Role-based route guard.
 * Usage: canActivate: [authGuard, roleGuard], data: { roles: ['SUPER_ADMIN', 'COMPANY_ADMIN', ...] }
 * Super Admin bypasses admin route restrictions; ESS-only routes still list EMPLOYEE explicitly.
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
  }

  const allowedRoles = (route.data?.['roles'] as string[]) || [];
  if (allowedRoles.length === 0) {
    return true;
  }

  const user = authService.getCurrentUser()();
  const userRole = user?.role || (user as any)?.roleName || '';

  if (canAccessRoute(userRole, allowedRoles)) {
    return true;
  }

  // Authenticated but not authorized — send to dashboard (not login)
  return router.createUrlTree(['/dashboard'], {
    queryParams: { denied: '1' }
  });
};
