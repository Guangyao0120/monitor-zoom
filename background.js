// 默认比例配置
const DEFAULT_SETTINGS = {
    laptopZoom: 1.5,
    externalZoom: 0.8
};

function adjustZoomForWindow(window) {
    chrome.storage.local.get(DEFAULT_SETTINGS, (settings) => {
        chrome.system.display.getInfo((displays) => {
            if (!displays || displays.length === 0) return;

            const windowCenterX = window.left + (window.width / 2);
            let currentDisplay = displays.find(d => {
                return windowCenterX >= d.bounds.left && windowCenterX <= (d.bounds.left + d.bounds.width);
            });

            if (!currentDisplay) {
                currentDisplay = displays.find(d => d.isPrimary) || displays[0];
            }

            const zoomFactor = currentDisplay.isPrimary ? settings.laptopZoom : settings.externalZoom;

            chrome.tabs.query({ active: true, windowId: window.id }, (tabs) => {
                if (tabs.length === 0) return;
                const tabId = tabs[0].id;
                chrome.tabs.setZoomSettings(tabId, { mode: "manual", scope: "per-tab" }, () => {
                    chrome.tabs.setZoom(tabId, zoomFactor);
                });
            });
        });
    });
}

// 监听逻辑保持不变
let timeout;
const debounce = (func, wait) => (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
};

chrome.windows.onBoundsChanged.addListener(debounce((win) => adjustZoomForWindow(win), 200));
chrome.tabs.onActivated.addListener((info) => chrome.windows.get(info.windowId, adjustZoomForWindow));
chrome.tabs.onUpdated.addListener((id, change, tab) => {
    if (change.status === 'complete') chrome.windows.get(tab.windowId, adjustZoomForWindow);
});
