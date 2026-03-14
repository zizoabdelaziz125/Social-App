export interface Comment {
  _id: string;
  content: string;
  image: string;
  commentCreator: CommentCreator;
  post: string;
  parentComment: null;
  likes: any[];
  likesCount: number;
  createdAt: Date;
  repliesCount: number;
  replies: any[];
  liked: boolean;
}

export interface CommentCreator {
  _id: string;
  name: string;
  username: string;
  photo: string;
}
