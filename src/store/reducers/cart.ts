import { produce } from 'immer';
import { ICart, ICartItem } from '../../types/cart';

interface IAction {
  type?: string;
  id?: number;
  amount?: number;
  product?: ICartItem;
}

export const initialState: ICart = [];

export default (state = initialState, action: IAction) => {
  switch (action.type) {
    case '@cart/ADD_SUCCESS':
      return produce<ICart>(state, draft => {
        const { product } = action;
        if (product) {
          draft.push(product);
        }
      });

    case '@cart/REMOVE':
      return produce<ICart>(state, draft => {
        const index = draft.findIndex(product => product.id === action.id);
        if (index >= 0) {
          draft.splice(index, 1);
        }
      });

    case '@cart/UPDATE_AMOUNT_SUCCESS': {
      return produce<ICart>(state, draft => {
        const index = draft.findIndex(
          (product: ICartItem) => product.id === action.id,
        );

        if (index >= 0) {
          draft[index].amount = Number(action.amount);
        }
      });
    }

    default:
      return state;
  }
};
