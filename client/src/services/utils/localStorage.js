const STORAGE_PREFIX = "inventory_business_copilot";

function getStorageKey(accountKey) {
  if (!accountKey) {
    console.error("A signed-in account is required to store Copilot history.");
    return null;
  }

  return `${STORAGE_PREFIX}:${encodeURIComponent(accountKey)}`;
}

export function saveConversation(messages, accountKey) {
  const storageKey = getStorageKey(accountKey);
  if (!storageKey) return;

  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify(messages)
    );
  } catch (error) {
    console.error("Failed to save conversation:", error);
  }
}

export function loadConversation(accountKey) {
  const storageKey = getStorageKey(accountKey);
  if (!storageKey) return null;

  try {
    const saved = localStorage.getItem(storageKey);

    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Failed to load conversation:", error);
    return null;
  }
}

export function clearConversationStorage(accountKey) {
  const storageKey = getStorageKey(accountKey);
  if (!storageKey) return;

  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.error("Failed to clear conversation:", error);
  }
}