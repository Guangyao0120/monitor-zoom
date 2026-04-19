document.addEventListener('DOMContentLoaded', () => {
    const laptopInput = document.getElementById('laptopZoom');
    const externalInput = document.getElementById('externalZoom');
    const saveBtn = document.getElementById('save');

    // 初始化加载
    chrome.storage.local.get({ laptopZoom: 1.5, externalZoom: 0.8 }, (items) => {
        laptopInput.value = items.laptopZoom;
        externalInput.value = items.externalZoom;
    });

    // 保存逻辑
    saveBtn.addEventListener('click', () => {
        const laptop = parseFloat(laptopInput.value) || 1.5;
        const external = parseFloat(externalInput.value) || 0.8;

        chrome.storage.local.set({ 
            laptopZoom: laptop, 
            externalZoom: external 
        }, () => {
            saveBtn.textContent = '已保存';
            saveBtn.style.background = '#0f9d58';
            setTimeout(() => window.close(), 800);
        });
    });
});
