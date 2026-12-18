import { selectIsAuthChecked, selectUser } from '@/services/slices/userSlice';
import { useSelector } from '@/services/store';
import { Preloader } from '@ui';
import { Navigate, useLocation } from 'react-router-dom';

import type { ReactNode } from 'react';

type ProtectedRouteProps = {
  children: ReactNode;
  onlyUnAuth?: boolean;
};

export const ProtectedRoute = ({
  children,
  onlyUnAuth = false,
}: ProtectedRouteProps): React.JSX.Element => {
  const user = useSelector(selectUser);
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const location = useLocation();

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!onlyUnAuth && !user) {
    return <Navigate replace to="/login" state={{ from: location }} />;
  }

  if (onlyUnAuth && user) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from ?? {
      pathname: '/',
    };
    return <Navigate replace to={from} />;
  }

  return <>{children}</>;
};
