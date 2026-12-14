import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const apiBase = import.meta.env.VITE_BASE_URL || "/";

const MyPlaylists = ({ onPlayTrack }) => {
  const { token } = useSelector((state) => state.auth);
  const [tracks, setTracks] = useState([]);
  const [message, setMessage] = useState("");
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const loadTracks = useCallback(async () => {
    try {
      const response = await axios.get(`${apiBase}api/songs/mine`, { headers });
      const audioRoot = `${apiBase}api/songs/mine`;
      setTracks((response.data.tracks || []).map((track) => ({
        ...track,
        audio: `${audioRoot}/${track.id}/audio?token=${encodeURIComponent(response.data.streamToken)}`,
      })));
    } catch {
      setMessage("Could not load your playlists.");
    }
  }, [headers]);

  useEffect(() => { loadTracks(); }, [loadTracks]);

  const playlists = tracks.reduce((groups, track) => {
    const name = track.playlist || "My uploads";
    (groups[name] ||= []).push(track);
    return groups;
  }, {});

  return <section className="mylibrary">
    <h2>My playlists</h2>
    <p>Your uploaded songs are grouped here by the playlist name you chose in My music.</p>
    {message && <p role="status" className="mylibrary-message">{message}</p>}
    {Object.entries(playlists).map(([name, songs]) => <div className="mylibrary-group" key={name}>
      <h3>{name} <span className="playlist-count">({songs.length} songs)</span></h3>
      {songs.map((track) => <div className="mylibrary-track" key={track.id}>
        <button type="button" onClick={() => onPlayTrack(track, songs)}>{track.title} <span>— {track.artist_name}</span></button>
      </div>)}
    </div>)}
    {!message && !tracks.length && <p>No playlists yet. Upload a song in My music and enter a playlist name.</p>}
  </section>;
};

export default MyPlaylists;
