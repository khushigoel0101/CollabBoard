export type Priority = 'low' | 'medium' | 'high';

export interface ICard {
  _id: string;
  title: string;
  description?: string;
  tags: string[];
  priority?: Priority | '';
  dueDate?: string; // 'YYYY-MM-DD'
  assignee?: string;
}

export type CardUpdates = Partial<Pick<ICard, 'title' | 'description' | 'tags' | 'priority' | 'dueDate' | 'assignee'>>;

export interface IList {
  _id: string;
  title: string;
  cards: ICard[];
}

export interface IBoard {
  _id: string;
  title: string;
  lists: IList[];
  createdAt: string;
  updatedAt: string;
}