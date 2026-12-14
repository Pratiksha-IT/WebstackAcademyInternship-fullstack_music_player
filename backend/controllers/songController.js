import axios from "axios";

const AUDIUS_API = "https://api.audius.co/v1";
const AUDIUS_APP_NAME = "webstack_music_player";

const searchAudiusTracks = async (query, limit = 15) => {
  const response = await axios.get(`${AUDIUS_API}/tracks/search`, {
    params: {
      query,
      limit,
      app_name: AUDIUS_APP_NAME,
    },
    timeout: 15000,
  });

  return (response.data?.data || [])
    .filter((track) => track.is_streamable && track.id)
    .map((track) => ({
      id: String(track.id),
      name: track.title,
      artist_name: track.user?.name || track.user?.handle || "Audius creator",
      image:
        track.artwork?.["480x480"] ||
        track.artwork?.["150x150"] ||
        track.user?.profile_picture?.["480x480"] ||
        "",
      duration: Number(track.duration) || 0,
      releasedate: (track.release_date || track.created_at || "").slice(0, 10),
      audio: `${AUDIUS_API}/tracks/${encodeURIComponent(track.id)}/stream?app_name=${AUDIUS_APP_NAME}`,
      source_url: track.permalink
        ? `https://audius.co${track.permalink}`
        : "https://audius.co",
      downloadable: Boolean(track.is_downloadable),
      download_url: track.is_downloadable
        ? `${AUDIUS_API}/tracks/${encodeURIComponent(track.id)}/download?app_name=${AUDIUS_APP_NAME}`
        : "",
    }));
};

// Search public Audius tracks with the Hindi catalog term.
const getSongs = async (req, res) => {
  try {
    const results = await searchAudiusTracks("hindi song");
    return res.status(200).json({ results });
  } catch (error) {
    console.error("Audius getSongs error:", error?.response?.data ?? error.message);
    return res.status(502).json({ message: "Could not load songs from Audius." });
  }
};

// Search public Audius tracks by Hindi term and playlist/search term.
const getPlaylistByTag = async (req, res) => {
  const tag = (req.params.tag || req.query.tag || "").toString().trim();
  if (!tag) {
    return res.status(400).json({ message: "Missing Tag Parameters" });
  }

  try {
    let results = await searchAudiusTracks(`hindi ${tag}`, 15);
    if (!results.length && tag.toLowerCase() !== "hindi song") {
      results = await searchAudiusTracks("hindi song", 15);
    }
    return res.status(200).json({ results });
  } catch (error) {
    console.error(
      "Audius search error:",
      error?.response?.data ?? error.message,
    );
    return res.status(502).json({ message: "Could not search Audius tracks." });
  }
};

// Toggle favourite songs
const toggleFavourite = async (req, res) => {
  try {
    const user = req.user;
    const song = req.body.song;

    const exists = user.favourites.find((fav) => fav.id === song.id);

    if (exists) {
      user.favourites = user.favourites.filter((fav) => fav.id !== song.id);
    } else {
      user.favourites.push(song);
    }

    await user.save();

    return res.status(200).json(user.favourites);
  } catch (error) {
    console.error(error.message);
    return res
      .status(400)
      .json({ message: "Favourites not added, something went wrong." });
  }
};

export { getSongs, getPlaylistByTag, toggleFavourite };
