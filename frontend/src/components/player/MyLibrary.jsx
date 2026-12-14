import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const apiBase = import.meta.env.VITE_BASE_URL || "/";

const MyLibrary = ({ onPlayTrack }) => {
  const { token } = useSelector((state) => state.auth);
  const [tracks, setTracks] = useState([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [playlist, setPlaylist] = useState("My uploads");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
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
      setMessage("Could not load your uploads.");
    }
  }, [headers]);
  useEffect(() => { loadTracks(); }, [loadTracks]);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file || !title.trim()) return setMessage("Choose an audio file and enter a title.");
    if (file.size > 8 * 1024 * 1024) return setMessage("Audio files must be smaller than 8 MB.");
    setBusy(true);
    setMessage("");
    const reader = new FileReader();
    reader.onerror = () => { setBusy(false); setMessage("Could not read that file."); };
    reader.onload = async () => {
      try {
        await axios.post(`${apiBase}api/songs/mine`, {
          title, artist_name: artist, playlist, fileName: file.name,
          mimeType: file.type || "audio/mpeg", audioData: reader.result,
        }, { headers });
        setTitle(""); setArtist(""); setFile(null);
        event.target.reset();
        await loadTracks();
        setMessage("Song uploaded to your library.");
      } catch (error) {
        setMessage(error.response?.data?.message || "Upload failed.");
      } finally { setBusy(false); }
    };
    reader.readAsDataURL(file);
  };

  const removeTrack = async (id) => {
    try {
      await axios.delete(`${apiBase}api/songs/mine/${id}`, { headers });
      setTracks((items) => items.filter((item) => item.id !== id));
    } catch { setMessage("Could not remove that song."); }
  };

  const playlists = tracks.reduce((groups, track) => {
    const key = track.playlist || "My uploads"; (groups[key] ||= []).push(track); return groups;
  }, {});

  return <section className="mylibrary">
    <h2>My music</h2>
    <p>Upload audio you own or have permission to use. Files are limited to 8 MB.</p>
    <form className="mylibrary-form" onSubmit={handleUpload}>
      <label>Song title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required /></label>
      <label>Artist<input value={artist} onChange={(e) => setArtist(e.target.value)} maxLength={120} placeholder="You" /></label>
      <label>Playlist name<input value={playlist} onChange={(e) => setPlaylist(e.target.value)} maxLength={80} placeholder="My uploads" /></label>
      <label>Audio file<input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" onChange={(e) => setFile(e.target.files?.[0] || null)} required /></label>
      <button disabled={busy}>{busy ? "Uploading…" : "Upload song"}</button>
    </form>
    {message && <p role="status" className="mylibrary-message">{message}</p>}
    {Object.entries(playlists).map(([name, items]) => <div className="mylibrary-group" key={name}>
      <h3>{name}</h3>
      {items.map((track) => <div className="mylibrary-track" key={track.id}>
        <button type="button" onClick={() => onPlayTrack(track, items)}>{track.title} <span>— {track.artist_name}</span></button>
        <button type="button" onClick={() => removeTrack(track.id)} aria-label={`Remove ${track.title}`}>Remove</button>
      </div>)}
    </div>)}
    {!tracks.length && <p>Your uploaded songs will appear here.</p>}
  </section>;
};

export default MyLibrary;
