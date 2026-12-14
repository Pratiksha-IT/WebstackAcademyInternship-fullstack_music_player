import React from "react";

import { IoIosSettings } from "react-icons/io";
import logo from "../../assets/wsa-logo.jpg";
import "../../css/sidemenu/SideMenu.css";
import { CiUser } from "react-icons/ci";
import { AiTwotoneHome, AiOutlineSearch, AiOutlineHeart } from "react-icons/ai";
import { FiMusic } from "react-icons/fi";
import { RiPlayList2Line } from "react-icons/ri";
import { useDispatch, useSelector } from "react-redux";
import { openAuthModal } from "../../redux/slices/uiSlice";

const SideMenu = ({ setView, view, onOpenEditProfile }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const displayUser = {
    name: user?.name || "Guest",
    avatar: user?.avatar || "",
  };

  const handleSearchClick = () => {
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    setView("search");
  };

  const handleFavouriteClick = () => {
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    setView("favourite");
  };
  const getNavBtnClass = (item) =>
    `sidemenu-nav-btn ${view === item ? "active" : ""}`;
  return (
    <>
      <aside className="sidemenu-root">
        {/* Logo */}
        <div className="sidemenu-header">
          <img src={logo} alt="wsa-logo" className="sidemenu-logo-img" />
          <img
            src="/src/assets/music-logo.jpg"
            alt="music-logo"
            className="sidemenu-logo-img"
          />
          <h2 className="sidemenu-logo-title">Dhwanikosh</h2>
        </div>
        {/* Navigation */}
        <nav className="sidemenu-nav" aria-label="Main navigation">
          <ul className="sidemenu-nav-list">
            <li>
              <button
                className={getNavBtnClass("home")}
                onClick={() => setView("home")}
              >
                <AiTwotoneHome className="sidemenu-nav-icon" size={18} />
                <span>Home</span>
              </button>
            </li>
            <li>
              <button
                onClick={handleSearchClick}
                className={getNavBtnClass("search")}
              >
                <AiOutlineSearch className="sidemenu-nav-icon" size={18} />
                <span> Search</span>
              </button>
            </li>
            <li>
              <button
                className={getNavBtnClass("favourite")}
                onClick={handleFavouriteClick}
              >
                <AiOutlineHeart size={18} />
                <span>Favourite</span>
              </button>
            </li>
            <li>
              <button className={getNavBtnClass("library")} onClick={() => isAuthenticated ? setView("library") : dispatch(openAuthModal("login"))}>
                <FiMusic className="sidemenu-nav-icon" size={18} />
                <span>My music</span>
              </button>
            </li>
            <li>
              <button className={getNavBtnClass("my-playlists")} onClick={() => isAuthenticated ? setView("my-playlists") : dispatch(openAuthModal("login"))}>
                <RiPlayList2Line className="sidemenu-nav-icon" size={18} />
                <span>My playlists</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="flex-1"></div>
        <div className="sidemenu-profile-row">
          <div className="profile-placeholder">
            {displayUser.avatar ? (
              <img
                src={displayUser.avatar}
                alt="profile"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <CiUser size={30} />
            )}
          </div>

          <div className="sidemenu-username-wrapper">
            <div className="sidemenu-username">{displayUser.name}</div>
          </div>

          {isAuthenticated && (
            <div className="settings-container">
              <button
                type="button"
                className="sidemenu-settings-btn"
                onClick={onOpenEditProfile}
              >
                <IoIosSettings size={20} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default SideMenu;
