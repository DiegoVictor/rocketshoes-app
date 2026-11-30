import { render, fireEvent } from '@testing-library/react-native';
import { Header } from '../../../src/components/Header';

const mockedNavigate = jest.fn();
jest.mock('@react-navigation/native', () => {
  return {
    useNavigation: () => ({
      navigate: mockedNavigate,
    }),
  };
});

const mockUseSelector = jest.fn();
jest.mock('react-redux', () => ({
  useSelector: (cb: <T>() => T) => mockUseSelector(cb),
}));

describe('Header component', () => {
  it('should be able to go to Home page', async () => {
    mockUseSelector.mockImplementation(cd => cd({ cart: [] }));

    const { getByTestId } = await render(<Header />);
    fireEvent.press(getByTestId('home'));

    expect(mockedNavigate).toHaveBeenCalledWith('Home');
  });

  it('should be able to go to Cart page', async () => {
    mockUseSelector.mockImplementation(cd => cd({ cart: [] }));

    const { getByTestId } = await render(<Header />);

    fireEvent.press(getByTestId('cart'));
    expect(mockedNavigate).toHaveBeenCalledWith('Cart');
  });
});
