import { Router } from "express";

import { getUserHistory, login, register } from "../controller/usercontroler.js";
const router = Router();

router.route("/login").post(login);
router.route("/register").post(register);
router.route("/get-all-history").get(getUserHistory);
router.route("/home").get((req, res) => {
  res.status(200).json({ message: "Welcome to home", status: "success" });
});


export default router;

