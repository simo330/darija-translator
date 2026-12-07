chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translate-to-darija",
    title: "Translate \"%s\" to Darija",
    contexts: ["selection"]
  });

  // Allow clicking the extension toolbar icon to toggle the side panel
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "translate-to-darija" && info.selectionText) {
    chrome.storage.local.set({
      selectedText: info.selectionText.trim(),
      autoTranslate: true,
      timestamp: Date.now()
    });

    if (tab && tab.windowId) {
      chrome.sidePanel.open({ windowId: tab.windowId });
    }
  }
});