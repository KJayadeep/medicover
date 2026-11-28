import { getAuth } from "firebase-admin/auth";
import crypto from "node:crypto";
import User from "../models/user.model.js";
import redis from "../../../shared/redis/redis.js";

export const login = async (req, res) => {
  try {
    const { token } = req.body || {};
    if (!token) {
      return res.status(400).json({ error: "Token is required" });
    }

    const decoded = await getAuth().verifyIdToken(token);
    let user = await User.findOne({ firebaseUid: decoded.uid });

    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        email: decoded.email,
        name: decoded.name || decoded.email?.split("@")[0] || "User",
        avatar: decoded.picture || null,
      });
    }

    const sessionId = crypto.randomUUID();

    redis.set(`session-${sessionId}`,JSON.stringify({
      userID:user._id,
      name:user.name,
      email:user.email,
      avatar:user.avatar
    }),"EX",60*60*24*7);

    res.cookie("session", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json(user);
  } catch (error) {
    console.error("Error during login:", error);
    return res.status(500).json({ error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const { session } = req.cookies?.session;
    await redis.del(`session-${session}`);
    res.clearCookie("session");
    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    console.error("Error during logout:", error);
    return res.status(500).json({ error: error.message });
  }
};
