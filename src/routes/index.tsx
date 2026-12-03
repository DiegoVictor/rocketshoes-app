import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Header } from '../components/Header';
import { Home } from '../pages/Home';
import { Cart } from '../pages/Cart';

export type StackParamList = {
  Home: undefined;
  Cart: undefined;
};

const { Navigator, Screen } = createNativeStackNavigator<StackParamList>();

const ref = createNavigationContainerRef<StackParamList>();
export function navigate(name: keyof StackParamList) {
  if (ref.isReady()) {
    ref.navigate(name);
  }
}

export const Navigation = () => {
  return (
    <NavigationContainer ref={ref}>
      <Navigator
        screenOptions={{
          contentStyle: {
            backgroundColor: '#191920',
          },
          header: () => <Header />,
        }}
        initialRouteName="Home"
      >
        <Screen name="Home" component={Home} />
        <Screen name="Cart" component={Cart} />
      </Navigator>
    </NavigationContainer>
  );
};
