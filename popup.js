const laptopInput = document.getElementById('laptopZoom');
const externalInput = document.getElementById('externalZoom');
const saveBtn = document.getElementById('save');

// 初始化加载现有设置
chrome.storage.local.get({ laptopZoom: 1.5, externalZoom: 0.8 }, (items) => {
    laptopInput.value = items.laptopZoom;
    externalInput.value = items.externalZoom;
});

// 保存设置
saveBtn.addEventListener('click', () => {
    const laptopZoom = parseFloat(laptopInput.value);
    const externalZoom = parseFloat(externalInput.value);
    
    chrome.storage.local.set({ laptopZoom, externalZoom }, () => {
        alert('设置已保存，刷新网页或拖拽窗口生效');
        window.close();
    });
});
