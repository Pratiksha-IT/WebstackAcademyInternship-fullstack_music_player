import mongoose from "mongoose";

const userTrackSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    artist_name: { type: String, trim: true, maxlength: 120, default: "You" },
    playlist: { type: String, trim: true, maxlength: 80, default: "My uploads" },
    image: { type: String, default: "" },
    audio: { type: Buffer, required: true },
    mimeType: { type: String, required: true },
    duration: { type: Number, default: 0 },
    source_url: { type: String, default: "" },
    releasedate: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("UserTrack", userTrackSchema);
