import React from "react";

import Auth from "../auth/Auth";
import Playlist from "../player/Playlist";
import SearchBar from "../search/SearchBar";
import SongList from "../player/SongList";
import SongGrid from "../songs/SongGrid";
import MyLibrary from "../player/MyLibrary";
import MyPlaylists from "../player/MyPlaylists";

import "../../css/mainArea/MainArea.css";
import { useSelector } from "react-redux";

const MainArea = ({
  view,
  currentIndex,
  onSelectSong,
  onSelectFavourite,
  onSelectTag,
  songsToDisplay,
  setSearchSongs,
  onPlayTrack,
}) => {
  const auth = useSelector((state) => state.auth);

  return (
    <div className="mainarea-root">
      <div className="mainarea-top">
        <Auth />
        {view === "home" && <Playlist onSelectTag={onSelectTag} />}
        {view === "search" && <SearchBar setSearchSongs={setSearchSongs} />}
      </div>

      <div className="mainarea-scroll">
        {(view === "home" || view === "search") && (
          <SongList
            songs={songsToDisplay}
            onSelectSong={onSelectSong}
            currentIndex={currentIndex}
          />
        )}

        {view === "favourite" && (
          <SongGrid
            songs={auth.user?.favourites || []}
            onSelectFavourite={onSelectFavourite}
          />
        )}
        {view === "library" && <MyLibrary onPlayTrack={onPlayTrack} />}
        {view === "my-playlists" && <MyPlaylists onPlayTrack={onPlayTrack} />}
      </div>
    </div>
  );
};

export default MainArea;
