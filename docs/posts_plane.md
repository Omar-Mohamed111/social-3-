# Posts Feature Implementation Plan

## 1. Project Architecture

The Posts feature will follow the existing Social-App architecture.

**Technology Stack:**

- Node.js
- TypeScript
- Express
- MongoDB
- Mongoose
- tsyringe for Dependency Injection
- AbstractRepository for database access
- Zod for request validation
- authGuard for JWT authentication

## 2. Existing Project Structure

The following components already exist and must be reused:

| Component        | Current State                                                          |
| ---------------- | ---------------------------------------------------------------------- |
| Post Model       | Already implemented                                                    |
| PostRepository   | Already implemented; extends `AbstractRepository<IPost>`               |
| PostService      | Empty implementation                                                   |
| PostController   | Empty implementation                                                   |
| Post Routes      | Empty implementation                                                   |
| DI Registrations | PostService, PostController, and PostRepository are already registered |

**Important:** Do not recreate existing models, repositories, or DI registrations.

## 3. Existing Data Models

### Post Model

The existing Post model contains:

| Field             | Type     | Description                                |
| ----------------- | -------- | ------------------------------------------ |
| `content`         | String   | Post text content                          |
| `userId`          | ObjectId | Reference to the User who created the post |
| `commentsCount`   | Number   | Number of comments; defaults to 0          |
| `reactionsCounts` | Number   | Number of reactions; defaults to 0         |
| `allowComments`   | Boolean  | Determines whether comments are allowed    |

The existing User model will be reused when user information is needed. No User model changes are required for this feature.

## 4. Architecture Responsibilities

### Validation Layer

- Define request schemas using Zod.
- Use the existing validation middleware.
- Validate incoming request data before it reaches the controller.

### Controller Layer

- Handle HTTP requests and responses.
- Extract required parameters and authenticated user information.
- Call the appropriate service methods.

### Service Layer

- Implement Posts business logic.
- Coordinate repository operations.
- Check post ownership before update and delete operations.
- Handle cases such as post not found or unauthorized access.

### Repository Layer

- Reuse the existing PostRepository.
- Use its inherited AbstractRepository methods where appropriate.
- Add repository methods only when the required operations cannot be handled by existing methods.

### Authentication

- Reuse the existing authGuard.
- It reads the `access_token` cookie, verifies the JWT, and attaches the authenticated payload to `req.user`.
- Apply authentication to protected routes.
- Never trust a user ID supplied by the request body when creating a post; use the authenticated user ID.

## 5. Posts API Roadmap

| Operation       | HTTP Method | Endpoint             |
| --------------- | ----------- | -------------------- |
| Create Post     | POST        | `/api/posts`         |
| Get Posts       | GET         | `/api/posts`         |
| Get Single Post | GET         | `/api/posts/:postId` |
| Update Post     | PATCH       | `/api/posts/:postId` |
| Delete Post     | DELETE      | `/api/posts/:postId` |

### Create Post

- Validate the request body.
- Get the user ID from the authenticated request.
- Create the post through PostService and PostRepository.

### Get Posts

- Retrieve posts from the database.
- Pagination strategy must be decided before implementation.

### Get Single Post

- Validate the post ID.
- Retrieve the requested post.
- Handle the post-not-found case.

### Update Post

- Validate the post ID and request body.
- Retrieve the post.
- Verify that the authenticated user owns it.
- Update the allowed fields.

### Delete Post

- Validate the post ID.
- Retrieve the post.
- Verify ownership before deletion.
- Apply the deletion strategy agreed upon for the project.

## 6. Implementation Order

1. Inspect the existing PostRepository and AbstractRepository methods.
2. Implement PostService.
3. Implement PostController.
4. Define Zod validation schemas.
5. Implement Post routes and apply authGuard.
6. Register the Post routes in the application if they are not already registered.
7. Review the implementation for consistency with the existing architecture.

## 7. Decisions Requiring Discussion

The following decisions must be settled before implementing the relevant behavior:

- Pagination strategy and default page size.
- Post visibility: public posts or restricted visibility.
- Deletion strategy: hard delete or soft delete.

Do not introduce additional features without explicit approval.

## 8. Scope Restrictions

- Reuse the existing Post and User models.
- Reuse the existing PostRepository and AbstractRepository.
- Do not create duplicate DI registrations.
- Do not introduce unrequested fields or features.
- Do not implement media uploads, likes, follows, or comments as part of this task.
- Keep implementation incremental and consistent with the current project structure.
