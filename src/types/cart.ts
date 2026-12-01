export interface ICartItem {
  id: number;
  title: string;
  image?: string;
  amount: number;
  price: number;
  priceFormatted?: string;
}

export interface CartItemWithSubtotal extends ICartItem {
  subtotal: string;
}

export type ICart<T = ICartItem> = T[];

export type ICartSummary = Record<number, number>;
