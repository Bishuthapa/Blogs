import mongoose, {type Document} from "mongoose"

export interface IBlog extends Document {
    title : string,
    author : mongoose.Types.ObjectId,
    content : string,
    tags : string[],
    published : boolean,
    createdAt : Date,
    updatedAt : Date
}

export type BlogWithAuthor = {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
  author: {
    _id: string;
    username: string;
  };
};

/** A post as pages receive it: plain JSON values, without the full text. */
export type PostSummary = {
  id: string;
  title: string;
  excerpt: string;
  tags: string[];
  published: boolean;
  createdAt: string;
  updatedAt: string;
  author: { id: string; username: string };
};

export type Post = PostSummary & { content: string };

export interface creatBlog {
    title: string,
    author : string,
    content : string,
    tags : string[]
}

export interface updateBlog extends creatBlog{
    id : string
}

export interface IUser extends Document {
    username : string,
    email : string,
    password : string,
    avatar? : string,
    isVerified : boolean,
    isAdmine: boolean,
    forgetPasswordToken: string,
    forgetPasswordTokenExpiry: Date | number,
    verifyToken: string,
    verifyTokenExpiry: Date | number,
    createdAt : Date,
    updatedAt? : Date,
}
export interface SendEmailParams {
  email: string;
  emailType: "verify" | "reset";
  userId: string;
}