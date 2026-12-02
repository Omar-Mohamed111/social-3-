import express from "express"
import { authRouter } from "./app/auth/auth.route"
import { userRouter } from "./app/user/user.route"
import { postRouter } from "./app/post/post.route"
import { commentRouter } from "./app/comment/comment.route"

export const router = express.Router()


router.use("/auth", authRouter)
router.use("/user", userRouter)
router.use("/post", postRouter)
router.use("/comment", commentRouter)
