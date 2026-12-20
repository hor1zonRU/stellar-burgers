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

    const historyRefreshDelayMs = 5_000;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refreshOrders = async (): Promise<void> => {
      await dispatch(fetchUserOrders());
      if (!stopped) {
        timer = setTimeout(() => void refreshOrders(), historyRefreshDelayMs);
      }
    };

    void refreshOrders();

    return (): void => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [dispatch, user]);

  return <ProfileOrdersUI orders={orders} />;
};
