import { runSaga } from 'redux-saga';
import { faker } from '@faker-js/faker';
import { Alert } from 'react-native';
import { updateAmount, addToCart } from '../../../src/store/sagas/cart';
import {
  updateAmountSuccess,
  addToCartSuccess,
} from '../../../src/store/actions/cart';
import { factory } from '../../utils/factory';
import { formatPrice } from '../../../src/helpers/formatPrice';
import { ICartItem } from '../../../src/types/cart';

const mockNavigate = jest.fn();
jest.mock('../../../src/routes/index', () => {
  return {
    navigate: (screen: string) => mockNavigate(screen),
  };
});

const mockCall = jest.fn();
const mockPut = jest.fn();
const mockSelect = jest.fn();
jest.mock('redux-saga/effects', () => {
  return {
    all: jest.fn(),
    takeLatest: jest.fn(),
    call: (method: any, path: string) => mockCall(method, path),
    put: (payload: Record<string, any>) => mockPut(payload),
    select: (cb: () => any) => mockSelect(cb),
  };
});

describe('Cart saga', () => {
  it('should be able update item amount', async () => {
    const dispatch = jest.fn();
    const product = await factory.attrs<ICartItem>('CartItem');
    const amount = faker.number.int({ min: 1, max: product.amount });

    mockCall.mockImplementation(() => ({ data: product }));

    await runSaga({ dispatch }, updateAmount, {
      type: '@cart/UPDATE_AMOUNT_REQUEST',
      id: product.id,
      amount,
    }).toPromise();

    expect(mockPut).toHaveBeenCalledWith(
      updateAmountSuccess(product.id, amount),
    );
  });

  it('should not be able update item amount with invalid amount', async () => {
    const dispatch = jest.fn();
    const product = await factory.attrs<ICartItem>('CartItem');
    const amount = -1;

    mockPut.mockClear();

    mockCall.mockImplementation(() => ({ data: product }));

    await runSaga({ dispatch }, updateAmount, {
      type: '@cart/UPDATE_AMOUNT_REQUEST',
      id: product.id,
      amount,
    }).toPromise();

    expect(mockPut).not.toHaveBeenCalled();
  });

  it('should not be able update item amount', async () => {
    const dispatch = jest.fn();
    Alert.alert = jest.fn();

    const product = await factory.attrs<ICartItem>('CartItem');
    const amount = faker.number.int({ min: 6 });

    mockCall.mockImplementation(() => ({ data: product }));

    await runSaga({ dispatch }, updateAmount, {
      type: '@cart/UPDATE_AMOUNT_REQUEST',
      id: product.id,
      amount,
    }).toPromise();

    expect(Alert.alert).toHaveBeenCalledWith(
      'Quantidade solicitada fora do estoque',
    );
  });

  it('should be able to add item to cart', async () => {
    const dispatch = jest.fn();
    const stock = await factory.attrs('Stock', {
      amount: faker.number.int({ min: 5 }),
    });
    const product = await factory.attrs<ICartItem>('CartItem');
    product.priceFormatted = formatPrice(product.price);

    mockSelect.mockImplementation(cb => cb({ cart: [] }));
    mockCall.mockImplementation((cb, uri) => {
      if (uri === `/stock/${product.id}`) {
        return { data: stock };
      }
      return { data: product };
    });

    await runSaga({ dispatch }, addToCart, {
      type: '@cart/ADD_REQUEST',
      id: product.id,
    }).toPromise();

    expect(mockPut).toHaveBeenCalledWith(
      addToCartSuccess({
        ...product,
        amount: 1,
        priceFormatted: product.priceFormatted,
      }),
    );
    expect(mockNavigate).toHaveBeenCalledWith('Cart');
  });

  it('should be able to increase item amount', async () => {
    const dispatch = jest.fn();
    const stock = await factory.attrs('Stock', {
      amount: faker.number.int({ min: 5 }),
    });
    const product = await factory.attrs<ICartItem>('CartItem', {
      amount: faker.number.int({ min: 1, max: stock.amount - 1 }),
    });

    mockSelect.mockImplementation(cb => cb({ cart: [product] }));
    mockCall.mockImplementation((_, uri) => {
      if (uri === `/stock/${product.id}`) {
        return { data: stock };
      }
      return { data: product };
    });

    await runSaga({ dispatch }, addToCart, {
      type: '@cart/ADD_REQUEST',
      id: product.id,
    }).toPromise();

    expect(mockPut).toHaveBeenCalledWith(
      updateAmountSuccess(product.id, product.amount + 1),
    );
  });

  it('should not be able to increase item amount', async () => {
    const dispatch = jest.fn();
    const stock = await factory.attrs('Stock', {
      amount: faker.number.int({ max: 5 }),
    });
    const product = await factory.attrs<ICartItem>('CartItem', {
      amount: faker.number.int({ min: 5 }),
    });

    mockSelect.mockImplementation(cb => cb({ cart: [product] }));
    mockCall.mockImplementation((_, uri) => {
      if (uri === `/stock/${product.id}`) {
        return { data: stock };
      }
      return { data: product };
    });
    Alert.alert = jest.fn();

    await runSaga({ dispatch }, addToCart, {
      type: '@cart/ADD_REQUEST',
      id: product.id,
    }).toPromise();

    expect(Alert.alert).toHaveBeenCalledWith(
      'Quantidade solicitada fora do estoque',
    );
  });
});
