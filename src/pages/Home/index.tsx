import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { FlatList, ScrollView } from 'react-native';
import { formatPrice } from '../../helpers/formatPrice';
import { addToCartRequest } from '../../store/actions/cart';
import { api } from '../../services/api';
import { IProduct } from '../../types/product';
import { ICart, ICartSummary } from '../../types/cart';
import {
  Container,
  Product,
  Preview,
  Name,
  Price,
  AddButton,
  AddButtonText,
  Amount,
  AmountText,
} from './styles';

export const Home = () => {
  const dispatch = useDispatch();

  const [products, setProducts] = useState<IProduct[]>([]);
  const amount = useSelector<{ cart: ICart }, ICartSummary>(state => {
    if (Array.isArray(state.cart) && state.cart.length > 0) {
      return state.cart.reduce<ICartSummary>((sum, product) => {
        sum[product.id] = product.amount;
        return sum;
      }, {});
    }

    return {};
  });

  useEffect(() => {
    (async () => {
      const response = await api.get<IProduct[]>('products');
      const data = response.data.map(product => ({
        ...product,
        priceFormatted: formatPrice(product.price),
      }));
      setProducts(data);
    })();
  }, []);

  return (
    <ScrollView>
      <Container>
        <FlatList
          horizontal
          data={products}
          extraData={amount}
          keyExtractor={product => String(product.id)}
          renderItem={({ item }) => (
            <Product testID={`product_${item.id}`}>
              <Preview source={{ uri: item.image }} />
              <Name testID={`product_title_${item.id}`}>{item.title}</Name>
              <Price testID={`product_price_${item.id}`}>
                {item.priceFormatted}
              </Price>
              <AddButton
                testID={`product_add_${item.id}`}
                onPress={() => {
                  dispatch(addToCartRequest(item.id));
                }}
              >
                <Amount>
                  <MaterialDesignIcons
                    name="cart-plus"
                    color="#FFF"
                    size={20}
                  />
                  <AmountText>{amount[item.id] || 0}</AmountText>
                </Amount>
                <AddButtonText>Adicionar</AddButtonText>
              </AddButton>
            </Product>
          )}
        />
      </Container>
    </ScrollView>
  );
};
