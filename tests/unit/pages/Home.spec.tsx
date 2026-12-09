import { fireEvent, act, render, waitFor } from '@testing-library/react-native';
import { Home } from '../../../src/pages/Home';
import { addToCartRequest } from '../../../src/store/actions/cart';
import { factory } from '../../utils/factory';
import { ICartItem } from '../../../src/types/cart';

jest.mock('../../../src/helpers/formatPrice', () => {
  return {
    formatPrice: (value: number) => `R$ ${value.toFixed(2)}`,
  };
});

const mockGet = jest.fn();
jest.mock('../../../src/services/api', () => {
  return {
    api: {
      get: () => mockGet(),
    },
  };
});

const mockUseSelector = jest.fn();
const mockUseDispatch = jest.fn();
jest.mock('react-redux', () => ({
  useSelector: (cb: () => any) => mockUseSelector(cb),
  useDispatch: () => mockUseDispatch(),
}));

describe('Home page', () => {
  it('should be able to see an item in the dashboard', async () => {
    const product = await factory.attrs<ICartItem>('CartItem');
    product.priceFormatted = `R$ ${product.price}.00`;

    mockUseDispatch.mockReturnValue(jest.fn());
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [product],
      }),
    );

    mockGet.mockResolvedValue({ data: [product] });

    const { getByTestId } = await render(<Home />);

    await waitFor(() => getByTestId(`product_${product.id}`));

    expect(getByTestId(`product_${product.id}`)).toBeTruthy();

    const productTitle = getByTestId(`product_title_${product.id}`);
    expect(productTitle).toBeTruthy();
    expect(productTitle.props.children).toBe(product.title);

    const productPrice = getByTestId(`product_price_${product.id}`);
    expect(productPrice).toBeTruthy();
    expect(productPrice.props.children).toBe(`R$ ${product.price.toFixed(2)}`);
  });

  it('should be able to add item to cart', async () => {
    const dispatch = jest.fn();

    const product = await factory.attrs<ICartItem>('CartItem');
    product.priceFormatted = `R$ ${product.price}.00`;

    mockUseDispatch.mockReturnValue(dispatch);
    mockUseSelector.mockImplementation(cb =>
      cb({
        cart: [],
      }),
    );

    mockGet.mockResolvedValue({ data: [product] });

    const { getByTestId } = await render(<Home />);

    await waitFor(() => getByTestId(`product_add_${product.id}`));

    const button = getByTestId(`product_add_${product.id}`);
    expect(button).toBeTruthy();

    await fireEvent.press(button);

    expect(dispatch).toHaveBeenCalledWith(addToCartRequest(product.id));
  });
});
