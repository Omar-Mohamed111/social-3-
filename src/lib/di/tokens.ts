export const TOKENS = {
  UserService: Symbol("UserService"),
  PostService: Symbol("PostService"),
  AuthService: Symbol("AuthService"),
  CommentService: Symbol("CommentService"),
  AuthOtpService: Symbol("AuthOtpService"),

  UserController: Symbol("UserController"),
  PostController: Symbol("PostController"),
  AuthController: Symbol("AuthController"),
  CommentController: Symbol("CommentController"),

  UserRepository: Symbol("UserRepository"),
  PostRepository: Symbol("PostRepository"),
  AuthRepository: Symbol("AuthRepository"),
  CommentRepository: Symbol("CommentRepository"),
  FriendRequestRepository: Symbol("FriendRequestRepository"),
  FriendListRepository: Symbol("FriendListRepository"),
  BlockListRepository: Symbol("BlockListRepository"),

  CloudProvider: Symbol("CloudProvider"),
  CacheProvider: Symbol("CacheProvider"),
  NodemailerProvider: Symbol("NodemailerProvider"),
  FirebaseProvider: Symbol("FirebaseProvider"),
};
