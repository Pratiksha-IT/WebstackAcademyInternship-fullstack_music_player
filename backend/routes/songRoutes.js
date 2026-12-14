import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getPlaylistByTag,
  getSongs,
  toggleFavourite,
} from "../controllers/songController.js";
import { deleteMyTrack, getMyTracks, uploadMyTrack } from "../controllers/userTrackController.js";

const songRouter = express.Router();

songRouter.get("/", getSongs);
songRouter.get("/playlistByTag/:tag", getPlaylistByTag);
songRouter.post("/favourite", protect, toggleFavourite);
songRouter.get("/favourites", protect, (req, res) => {
  res.json(req.user.favourites);
});
songRouter.get("/mine", protect, getMyTracks);
songRouter.post("/mine", protect, uploadMyTrack);
songRouter.delete("/mine/:id", protect, deleteMyTrack);

export default songRouter;
