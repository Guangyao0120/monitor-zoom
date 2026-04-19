const DEFAULT_SETTINGS = {
    laptopZoom: 1.5,
    externalZoom: 0.8
};

// 核心缩放函数
function adjustZoomForWindow(window) {
    chrome.storage.local.get(DEFAULT_SETTINGS, (settings) => {
        chrome.system.display.getInfo((displays) => {
            if (!displays || displays.length === 0) return;

            // 获取窗口中心点
            const windowCenterX = window.left + (window.width / 2);
            
            // 匹配显示器
            let currentDisplay = displays.find(d => {
                return windowCenterX >= d.bounds.left && windowCenterX <= (d.bounds.left + d.bounds.width);
            });

            if (!currentDisplay) {
                currentDisplay = displays.find(d => d.isPrimary) || displays[0];
            }

            const zoomFactor = currentDisplay.isPrimary ? settings.laptopZoom : settings.externalZoom;

            // 获取当前活跃标签页并设置缩放
            chrome.tabs.query({ active: true, windowId: window.id }, (tabs) => {
                if (tabs.length === 0) return;
                const tabId = tabs[0].id;

                // 使用 automatic 模式和 per-tab 作用域确保隔离性
                chrome.tabs.setZoomSettings(tabId, { 
                    mode: "automatic", 
                    scope: "per-tab" 
                }, () => {
                    chrome.tabs.setZoom(tabId, zoomFactor);
                });
            });
        });
    });
}

// 防抖处理
let timeout;
const debounce = (func, wait) => (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
};

// 监听器：位置变动、标签切换、页面刷新
chrome.windows.onBoundsChanged.addListener(debounce((win) => adjustZoomForWindow(win), 200));
chrome.tabs.onActivated.addListener((info) => chrome.windows.get(info.windowId, adjustZoomForWindow));
chrome.tabs.onUpdated.addListener((id, change, tab) => {
    if (change.status === 'complete') {
        chrome.windows.get(tab.windowId, adjustZoomForWindow);
    }
});
