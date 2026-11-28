import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  LayoutDashboard,
  MessageCircle,
  FileText,
  UserRound,
  LogOut,
  HeartPulse,
  X,
  Plus,
  MessageSquare,
  SquarePen,
  Coins,
} from "lucide-react";

import { createConversation } from "../features/createConversation.js";
import { createConversation as getConversation } from "../features/getConversation.js";
import { logout } from "../features/logout.js";

import {
  setConversation,
  addConversation,
  setSelectedConversation,
} from "../redux/conversationSlice.js";
import { setUserdata } from "../redux/userSlice.js";

const SideBar = ({
  isOpen,
  setIsOpen,
  onNewChat,
  onSelectConversation,
  onLogout,
  onCreditsClick,
  userData,
}) => {
  const dispatch = useDispatch();

  const { conversations, selectedConversation, selectedConverstaion } =
    useSelector((state) => state.conversation || {});

  const reduxUserData = useSelector((state) => state.user?.userData);
  const currentUser = userData || reduxUserData;

  const activeConversation = selectedConversation || selectedConverstaion;

  // Navigation items
  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "AI Assistant", path: "/", icon: MessageCircle },
    { name: "Medical Records", path: "/medical-records", icon: FileText },
    { name: "Profile", path: "/profile", icon: UserRound },
  ];

  // Fetch conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await getConversation();
        if (Array.isArray(response)) {
          dispatch(setConversation(response));
        } else if (response && Array.isArray(response.conversations)) {
          dispatch(setConversation(response.conversations));
        }
      } catch (error) {
        console.error("Error fetching conversations:", error);
      }
    };
    fetchConversations();
  }, [dispatch]);

  // Create new conversation
  const handleCreateConversation = async () => {
    try {
      const data = await createConversation();

      if (data && (data._id || data.id)) {
        dispatch(addConversation(data));
        dispatch(setSelectedConversation(data));
        onSelectConversation?.(data);
        onNewChat?.(data);
        setIsOpen?.(false);
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
    }
  };

  // New conversation button in header
  const handleNewChat = () => {
    handleCreateConversation();
  };

  // Select conversation
  const handleSelectConversation = (conversation) => {
    dispatch(setSelectedConversation(conversation));
    onSelectConversation?.(conversation);
    setIsOpen?.(false);
  };

  const handleLogoutClick = async () => {
    try {
      if (onLogout) {
        await onLogout();
      } else {
        await logout();
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      dispatch(setUserdata(null));
      dispatch(setSelectedConversation(null));
      setIsOpen?.(false);
    }
  };

  const name =
    currentUser?.name ||
    currentUser?.displayName ||
    currentUser?.email?.split("@")[0] ||
    "User";

  const avatar =
    currentUser?.photoURL || currentUser?.avatar || currentUser?.profilePicture;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen?.(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-screen w-64 flex-col
          border-r border-gray-100
          bg-white px-5 py-6
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="mb-7 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-white">
              <HeartPulse size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-900">Medicover</h1>
              <p className="text-xs text-gray-400">Healthcare Platform</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <span className="rounded-full border border-teal-100 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-600">
              Free
            </span>

            <button
              type="button"
              onClick={handleNewChat}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-teal-50 hover:text-teal-600"
              aria-label="New conversation"
            >
              <SquarePen size={20} />
            </button>

            {/* Mobile Close */}
            <button
              type="button"
              onClick={() => setIsOpen?.(false)}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* New Conversation Button */}
        <button
          type="button"
          onClick={handleCreateConversation}
          className="mb-7 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98]"
        >
          <Plus size={19} />
          New Conversation
        </button>

        {/* Navigation */}
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Menu
        </p>

        <nav className="mb-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end
                onClick={() => setIsOpen?.(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-teal-50 text-teal-600"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Recent Conversations */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-3 flex items-center justify-between px-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Recent Conversations
            </p>

            <MessageSquare size={16} className="text-gray-400" />
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto">
            {Array.isArray(conversations) && conversations.length > 0 ? (
              conversations.map((conversation, index) => {
                const convId = conversation._id || conversation.id;
                const activeId =
                  activeConversation?._id || activeConversation?.id;
                const isActive = activeId && convId && activeId === convId;

                return (
                  <button
                    key={convId || index}
                    type="button"
                    onClick={() => handleSelectConversation(conversation)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                      isActive
                        ? "bg-teal-50 text-teal-700"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <MessageCircle size={17} className="shrink-0" />

                    <span className="truncate">
                      {conversation.title || "New Conversation"}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-3 text-xs text-gray-400">
                No recent conversations
              </p>
            )}
          </div>
        </div>

        {/* User Profile Section */}
        <div className="mt-5 border-t border-gray-100 pt-5">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-teal-100 bg-teal-50">
              {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-teal-600">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* User Details */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {name}
              </p>

              <p className="mt-1 text-xs text-gray-400">Free Plan</p>
            </div>

            {/* Credits */}
            <button
              type="button"
              onClick={onCreditsClick}
              className="rounded-lg p-2 text-amber-500 transition hover:bg-amber-50"
              aria-label="Credits"
            >
              <Coins size={21} />
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogoutClick}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
              aria-label="Logout"
            >
              <LogOut size={21} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SideBar;
