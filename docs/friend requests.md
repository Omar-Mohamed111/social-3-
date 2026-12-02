## flow

- store requests come from users to get [approve/dicline] by anthor user
- get all requests from users

- if get approve
  - remove his request from model(table)
  - add the user to the friend list model(table)
    - block user add user to blacklist table
    - or unfriend user

- if get dicline
  - remove his request from model(table)
  - block user add user to blacklist table

## firend request model(table)

- {senderId, reciverId, createdAt } => [accept/decline]

## firend list model(table)

- store all freiends from user => [{ userId, friendI ,createdAt}, { userId, friendId ,createdAt}]

## blackList model(table)

- store all blocked user from user => [{ userId, blockedUserId ,createdAt}]
