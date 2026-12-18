import { fetchUserOrders, selectUserOrders } from '@/services/slices/orderSlice';
import { selectUser } from '@/services/slices/userSlice';
import { useDispatch, useSelector } from '@/services/store';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectUserOrders);
  const user = useSelector(selectUser);

  useEffect(() => {
    if (!user) return;

    void dispatch(fetchUserOrders());
    const intervalId = setInterval(() => {
      void dispatch(fetchUserOrders());
    }, 5000);

    return (): void => {
      clearInterval(intervalId);
    };
  }, [dispatch, user]);

  return <ProfileOrdersUI orders={orders} />;
};
