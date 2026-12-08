// Time of a message inside a chat: "14:05"
export const formatMessageTime = (isoDate) =>
  new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// Time of the last message in the chat list: "14:05" if it's from today, "3 Dec" if older
export const formatChatTime = (isoDate) => {
  const date = new Date(isoDate);
  const isToday = date.toDateString() === new Date().toDateString();

  return isToday
    ? formatMessageTime(isoDate)
    : date.toLocaleDateString([], { day: 'numeric', month: 'short' });
};
