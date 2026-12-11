export const formatMessageTime = (isoDate) =>
  new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const formatChatTime = (isoDate) => {
  const date = new Date(isoDate);
  const isToday = date.toDateString() === new Date().toDateString();

  return isToday
    ? formatMessageTime(isoDate)
    : date.toLocaleDateString([], { day: 'numeric', month: 'short' });
};
