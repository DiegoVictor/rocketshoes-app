import { render, fireEvent } from '@testing-library/react-native';
import { Cart } from '../../../src/pages/Cart';
import {
  removeFromCart,
  updateAmountRequest,
} from '../../../src/store/actions/cart';
import { factory } from '../../utils/factory';
import { ICartItem } from '../../../src/types/cart';

jest.mock('../../../src/helpers/formatPrice', () => {
  return {
    formatPrice: (value: number) => `R$ ${value.toFixed(2)}`,
  };
});

const mockUseSelector = jest.fn();
const mockUseDispatch = jest.fn();
jest.mock('react-redux', () => ({
  useSelector: (cb: () => any) => mockUseSelector(cb),
  useDispatch: () => mockUseDispatch(),
}));

jest.mock('@react-navigation/elements', () => {
  return {
    useHeaderHeight: jest.fn(),
  };
});

describe('Cart page', () => {
  it('should be able to see an item on the cart', async () => {
    const product = await factory.attrs<ICartItem>('CartItem');

    product.priceFormatted = `R$ ${product.price}.00`;

    mockUseDispatch.mockReturnValue(jest.fn());
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [product],
      }),
    );

    const { getByTestId, getByText } = await render(<Cart />);

    expect(getByTestId(`item_${product.id}`)).toBeTruthy();
    expect(getByText(product.title)).toBeTruthy();
    expect(getByTestId(`item_price_${product.id}`)).toHaveTextContent(
      product.priceFormatted,
    );
    expect(getByTestId(`item_subtotal_${product.id}`)).toHaveTextContent(
      `R$ ${product.price * product.amount}.00`,
    );
    expect(getByTestId('total')).toHaveTextContent(
      `R$ ${product.price * product.amount}.00`,
    );
  });

  it('should be able to see the cart empty', async () => {
    mockUseDispatch.mockReturnValue(jest.fn());
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [],
      }),
    );

    const { getByText } = await render(<Cart />);

    expect(getByText('Seu carrinho está vazio.')).toBeTruthy();
  });

  it('should be able to remove an item from the cart', async () => {
    const product = await factory.attrs<ICartItem>('CartItem');
    product.priceFormatted = `R$ ${product.price}.00`;

    const dispatch = jest.fn();

    mockUseDispatch.mockReturnValue(dispatch);
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [product],
      }),
    );
    const { getByTestId } = await render(<Cart />);

    fireEvent.press(getByTestId(`item_delete_${product.id}`));
    expect(dispatch).toHaveBeenCalledWith(removeFromCart(product.id));
  });

  it('should be able to increase item amount', async () => {
    const product = await factory.attrs<ICartItem>('CartItem');
    product.priceFormatted = `R$ ${product.price}.00`;

    const dispatch = jest.fn();

    mockUseDispatch.mockReturnValue(dispatch);
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [product],
      }),
    );
    const { getByTestId } = await render(<Cart />);

    fireEvent.press(getByTestId(`item_increment_${product.id}`));
    expect(dispatch).toHaveBeenCalledWith(
      updateAmountRequest(product.id, product.amount + 1),
    );
  });

  it('should be able to decrease item amount', async () => {
    const product = await factory.attrs<ICartItem>('CartItem');
    product.priceFormatted = `R$ ${product.price}.00`;

    const dispatch = jest.fn();

    mockUseDispatch.mockReturnValue(dispatch);
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [product],
      }),
    );
    const { getByTestId } = await render(<Cart />);

    fireEvent.press(getByTestId(`item_decrement_${product.id}`));
    expect(dispatch).toHaveBeenCalledWith(
      updateAmountRequest(product.id, product.amount - 1),
    );
  });
});
