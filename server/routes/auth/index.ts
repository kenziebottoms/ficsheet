import express from "express";
import jwt from "jsonwebtoken";

import passport from "./passportStrategy.ts";
import { hashPassword } from "./utils.ts";

import { getAvailableYears } from "../../db/entries.ts";
import { insertUser } from "../../db/users.ts";
import type { ApiError } from "../../types.ts";

import type { User, WithId } from "../../../src/types.ts";
import type {
  SignUpFormValues,
  UserIdentity,
} from "../../../src/forms/types.js";

/** Root URL: /api/auth */
const authRouter = express.Router();

/**
 * POST /api/auth/login
 */
authRouter.post("/login", (req, res) => {
  passport.authenticate("local", (err: ApiError, user: WithId<User>) => {
    if (err) {
      return res.status(err.status).json(err);
    }
    if (user == null) {
      return res.status(401).json({ message: "Authentication failed" });
    }
    console.log(`user ${user.username} logged in`);

    jwt.sign(
      { user },
      "JWT_SECRET",
      async (err: Error | null, token: string | undefined) => {
        if (err) {
          return res.json(err);
        }

        console.log("setting cookie");
        const availableYears = await getAvailableYears(user.id);
        return res
          .cookie("jwt", token, { signed: true })
          .status(200)
          .json({
            user: {
              id: user.id,
              email: user.email,
              username: user.username,
            },
            availableYears,
          } as UserIdentity);
      },
    );
  })(req, res);
});

/**
 * POST /api/auth/signup
 */
authRouter.post("/signup", function (req, res) {
  const formData = req.body as SignUpFormValues;

  hashPassword(formData.password)
    .then(async ({ salt, hash }) => {
      const response = await insertUser({
        username: formData.username,
        email: formData.email,
        salt,
        hashedPassword: hash,
      });
      return res.status(201).json({
        user: {
          id: response.id,
          email: response.email,
          username: response.username,
        },
        availableYears: [],
      } as UserIdentity);
    })
    .catch((err: ApiError) => res.status(err.status).json(err));
});

/** Require JWT authentication from here on out */
authRouter.use(
  "/",
  passport.authenticate("jwt-cookiecombo", { session: false }),
);

/**
 * GET /api/auth/me
 */
authRouter.get("/me", async (req, res) => {
  const user = req.user as WithId<User>;
  const availableYears = await getAvailableYears(user.id);
  return res.status(200).json({
    user: req.user,
    availableYears,
  } as UserIdentity);
});

/**
 * POST /api/auth/logout
 */
authRouter.post("/logout", (_req, res) => {
  return res
    .clearCookie("jwt")
    .status(200)
    .json({ message: "Succeessfully logged out." });
});

export default authRouter;
