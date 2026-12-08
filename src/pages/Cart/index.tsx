import { useMemo } from 'react';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { Text, TouchableOpacity } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useHeaderHeight } from '@react-navigation/elements';
import { formatPrice } from '../../helpers/formatPrice';
import { CartItemWithSubtotal, ICart } from '../../types/cart';
import { updateAmountRequest, removeFromCart } from '../../store/actions/cart';
import {
  CartItems,
  Product,
  ProductImage,
  Details,
  Price,
  Remove,
  Quantity,
  QuantityAmount,
  Header,
  Subtotal,
  Total,
  Finish,
  TotalText,
  TotalAmount,
  FinishText,
  EmptyCartText,
  EmptyCart,
} from './styles';

export const Cart = () => {
  const dispatch = useDispatch();
  const headerHeight = useHeaderHeight();

  const total = useSelector<{ cart: ICart }, string>(state => {
    return formatPrice(
      state.cart.reduce(
        (sum, product) => sum + product.price * product.amount,
        0,
      ),
    );
  });

  const cart = useSelector<{ cart: ICart }, ICart<CartItemWithSubtotal>>(
    state =>
      state.cart.map(product => ({
        ...product,
        subtotal: formatPrice(product.price * product.amount),
      })),
  );

  const cartSize = useMemo(() => cart.length, [cart]);

  if (cartSize > 0) {
    return (
      <CartItems>
        {cart.map(product => (
          <Product key={product.id} testID={`item_${product.id}`}>
            <Header>
              <ProductImage source={{ uri: product.image }} />
              <Details>
                <Text>{product.title}</Text>
                <Price testID={`item_price_${product.id}`}>
                  {product.priceFormatted}
                </Price>
              </Details>
              <Remove
                testID={`item_delete_${product.id}`}
                onPress={() => dispatch(removeFromCart(product.id))}
              >
                <MaterialDesignIcons
                  name="delete-forever"
                  size={24}
                  color="#7159C1"
                />
              </Remove>
            </Header>
            <Quantity>
              <TouchableOpacity
                testID={`item_decrement_${product.id}`}
                onPress={() =>
                  dispatch(updateAmountRequest(product.id, product.amount - 1))
                }
              >
                <MaterialDesignIcons
                  name="minus-circle-outline"
                  size={20}
                  color="#7159C1"
                />
              </TouchableOpacity>
              <QuantityAmount value={String(product.amount)} />
              <TouchableOpacity
                testID={`item_increment_${product.id}`}
                onPress={() =>
                  dispatch(updateAmountRequest(product.id, product.amount + 1))
                }
              >
                <MaterialDesignIcons
                  name="plus-circle-outline"
                  size={20}
                  color="#7159C1"
                />
              </TouchableOpacity>
              <Subtotal testID={`item_subtotal_${product.id}`}>
                {product.subtotal}
              </Subtotal>
            </Quantity>
          </Product>
        ))}

        <Total>
          <TotalText>TOTAL</TotalText>
          <TotalAmount testID="total">{total}</TotalAmount>
          <Finish>
            <FinishText>Finalizar Pedido</FinishText>
          </Finish>
        </Total>
      </CartItems>
    );
  }

  return (
    <EmptyCart style={{ paddingBottom: headerHeight }}>
      <MaterialDesignIcons name="cart-outline" size={64} color="#eee" />
      <EmptyCartText>Seu carrinho está vazio.</EmptyCartText>
    </EmptyCart>
  );
};
