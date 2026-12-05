import { Alert } from 'react-native';
import { call, select, put, all, takeLatest } from 'redux-saga/effects';
import { formatPrice } from '../../helpers/formatPrice';
import { AxiosResponse } from 'axios';
import { ICartItem } from '../../types/cart';
import { addToCartSuccess, updateAmountSuccess } from '../actions/cart';
import { api } from '../../services/api';
import { IProduct } from '../../types/product';
import { navigate } from '../../routes/index';

interface AddToCartAction {
  type: '@cart/ADD_REQUEST';
  id: number;
}

interface UpdateAmountAction {
  type: '@cart/UPDATE_AMOUNT_REQUEST';
  id: number;
  amount: number;
}

export function* addToCart({ id }: AddToCartAction) {
  const product: ICartItem = yield select(state =>
    state.cart.find((product: ICartItem) => product.id === id),
  );

  const stock: AxiosResponse<ICartItem> = yield call(api.get, `/stock/${id}`);
  const stockAmount = stock.data.amount;
  const currentAmount = product ? product.amount : 0;

  const amount = currentAmount + 1;
  if (amount > stockAmount) {
    Alert.alert('Quantidade solicitada fora do estoque');
    return;
  }

  if (product) {
    yield put(updateAmountSuccess(id, amount));
  } else {
    const response: AxiosResponse<IProduct> = yield call(
      api.get,
      `/products/${id}`,
    );

    const data = {
      ...response.data,
      amount: 1,
      priceFormatted: formatPrice(response.data.price),
    };

    yield put(addToCartSuccess(data));
    navigate('Cart');
  }
}

export function* updateAmount({ id, amount }: UpdateAmountAction) {
  if (amount > 0) {
    const stock: AxiosResponse<ICartItem> = yield call(api.get, `/stock/${id}`);
    const stockAmount = stock.data.amount;

    if (amount > stockAmount) {
      Alert.alert('Quantidade solicitada fora do estoque');
      return;
    }

    yield put(updateAmountSuccess(id, amount));
  }
}

export default all([
  takeLatest('@cart/ADD_REQUEST', addToCart),
  takeLatest('@cart/UPDATE_AMOUNT_REQUEST', updateAmount),
]);
