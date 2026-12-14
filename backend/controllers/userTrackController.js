import jwt from "jsonwebtoken";
import UserTrack from "../models/userTrackModel.js";

const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const allowedTypes = new Set(["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/mp4", "audio/aac", "audio/flac", "audio/x-wav"]);

export const getMyTracks = async (req, res) => {
  const tracks = await UserTrack.find({ owner: req.user.id })
    .select("-audio")
    .sort({ createdAt: -1 })
    .lean();
  const streamToken = jwt.sign(
    { id: String(req.user.id), media: true },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
  res.json({ streamToken, tracks: tracks.map((track) => ({ ...track, id: String(track._id) })) });
};

export const uploadMyTrack = async (req, res) => {
  try {
    const { title, artist_name, playlist, image, audioData, mimeType, fileName } = req.body;
    if (!title?.trim() || !audioData || !mimeType || !fileName) {
      return res.status(400).json({ message: "Add a song title and choose an audio file." });
    }
    if (!allowedTypes.has(mimeType.toLowerCase())) {
      return res.status(415).json({ message: "Choose an MP3, WAV, OGG, M4A, AAC, or FLAC audio file." });
    }
    const encoded = audioData.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(encoded, "base64");
    if (!buffer.length || buffer.length > MAX_AUDIO_BYTES) {
      return res.status(413).json({ message: "Audio files must be smaller than 8 MB." });
    }
    const track = await UserTrack.create({
      owner: req.user.id,
      title: title.trim(),
      artist_name: artist_name?.trim() || "You",
      playlist: playlist?.trim() || "My uploads",
      image: typeof image === "string" ? image : "",
      audio: buffer,
      mimeType,
      source_url: "",
    });
    res.status(201).json({ id: String(track._id), title: track.title, artist_name: track.artist_name, playlist: track.playlist });
  } catch (error) {
    console.error("Track upload failed:", error.message);
    res.status(500).json({ message: "Upload failed. Check the audio file and ImageKit configuration." });
  }
};

export const streamMyTrack = async (req, res) => {
  try {
    const payload = jwt.verify(req.query.token, process.env.JWT_SECRET);
    if (!payload.media) return res.status(401).end();
    const track = await UserTrack.findOne({ _id: req.params.id, owner: payload.id }).select("audio mimeType title");
    if (!track) return res.status(404).json({ message: "Song not found." });
    res.set({
      "Content-Type": track.mimeType,
      "Content-Length": String(track.audio.length),
      "Content-Disposition": `inline; filename="${track.title.replace(/[\r\n\"]+/g, "_")}"`,
      "Cache-Control": "private, no-store",
    });
    return res.send(track.audio);
  } catch {
    return res.status(401).json({ message: "Your library link expired. Reopen My music to refresh it." });
  }
};

export const deleteMyTrack = async (req, res) => {
  const removed = await UserTrack.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!removed) return res.status(404).json({ message: "Song not found in your library." });
  res.status(204).end();
};
