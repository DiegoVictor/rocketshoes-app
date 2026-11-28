import { TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Container, Logo, Basket, Amount } from './styles';
import { StackParamList } from '../../routes';
import { ICart } from '../../types/cart';

type NavigateProps = NativeStackScreenProps<StackParamList>['navigation'];

export const Header = () => {
  const cartSize = useSelector<{ cart: ICart }, number>(
    state => state.cart.length,
  );
  const { navigate } = useNavigation<NavigateProps>();

  return (
    <Container>
      <TouchableOpacity testID="home" onPress={() => navigate('Home')}>
        <Logo />
      </TouchableOpacity>

      <Basket testID="cart" onPress={() => navigate('Cart')}>
        <>
          <MaterialDesignIcons name="basket" color="#FFF" size={24} />
          <Amount>{cartSize}</Amount>
        </>
      </Basket>
    </Container>
  );
};
