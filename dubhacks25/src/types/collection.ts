export interface CardData {
  name: string;
  price: number;
  image: string;
}

export interface CollectionResponse {
  success: boolean;
  total_items: number;
  total_value: number;
  cards: CardData[];
  error?: string;
  message?: string;
}
