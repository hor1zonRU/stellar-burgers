import {
  selectIngredients,
  selectIngredientsLoading,
} from '@/services/slices/ingredientsSlice';
import {
  fetchOrderByNumber,
  selectCurrentOrder,
  selectOrdersError,
  selectOrdersLoading,
} from '@/services/slices/orderSlice';
import { useDispatch, useSelector } from '@/services/store';
import { Button } from '@krgaa/react-developer-burger-ui-components';
import { Preloader, OrderInfoUI } from '@ui';
import { useEffect, useMemo } from 'react';
import { useLocation, useParams, type Location } from 'react-router-dom';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams<{ number: string }>();
  const orderNumber = Number(number);
  const location = useLocation();
  const state = location.state as { background?: Location } | null;
  const isModal = Boolean(state?.background);

  const dispatch = useDispatch();
  const currentOrder = useSelector(selectCurrentOrder);
  const isOrderLoading = useSelector(selectOrdersLoading);
  const orderError = useSelector(selectOrdersError);
  const ingredients = useSelector(selectIngredients);
  const isIngredientsLoading = useSelector(selectIngredientsLoading);

  const isValidNumber = !Number.isNaN(orderNumber) && orderNumber > 0;
  const orderData =
    currentOrder && currentOrder.number === orderNumber ? currentOrder : null;

  useEffect(() => {
    if (isValidNumber) {
      void dispatch(fetchOrderByNumber(orderNumber));
    }
  }, [dispatch, isValidNumber, orderNumber]);

  /* Готовим данные для отображения */
  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (isOrderLoading || isIngredientsLoading) {
    return <Preloader />;
  }

  if (orderError) {
    return (
      <div className="pt-10" style={{ textAlign: 'center' }}>
        <p className="text text_type_main-medium pb-4">
          Не удалось загрузить информацию о заказе
          {orderError.message ? `: ${orderError.message}` : '.'}
        </p>
        {isValidNumber && (
          <Button
            type="primary"
            htmlType="button"
            size="medium"
            onClick={() => {
              void dispatch(fetchOrderByNumber(orderNumber));
            }}
          >
            Повторить попытку
          </Button>
        )}
      </div>
    );
  }

  if (!orderInfo) {
    return (
      <p className="text text_type_main-medium pt-10" style={{ textAlign: 'center' }}>
        Заказ не найден
      </p>
    );
  }

  return (
    <>
      {!isModal && (
        <p
          className="text text_type_digits-default pt-10"
          style={{ textAlign: 'center' }}
        >
          #{String(orderInfo.number).padStart(6, '0')}
        </p>
      )}
      <OrderInfoUI orderInfo={orderInfo} />
    </>
  );
};
