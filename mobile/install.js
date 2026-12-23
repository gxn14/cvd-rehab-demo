let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => { installPrompt = undefined; });
document.addEventListener('click', async event => {
  if (!event.target.closest('[data-install]')) return;
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    try {
      await prompt.prompt();
      return;
    } catch (error) {
      console.warn('浏览器无法打开安装提示', error);
    }
  }
  let guide = document.getElementById('install-guide');
  if (!guide) {
    guide = document.createElement('dialog');
    guide.id = 'install-guide';
    guide.style.cssText = 'margin:auto;width:min(90%,29rem);max-width:90%;border:1px solid #a5c7ca;border-radius:1rem;padding:1.25rem;color:#163e43;background:white';
    guide.innerHTML = '<h2 style="font-size:1.2rem;font-weight:bold">添加到手机桌面</h2><p style="margin:.75rem 0">iPhone：在 Safari 打开此页，点「分享」→「添加到主屏幕」。若显示「作为网页 App 打开」，请开启。</p><p style="margin:.75rem 0">安卓：在 Chrome 打开此页，点右上角菜单 →「添加到主屏幕」→「安装」。</p><form method="dialog"><button style="border:1px solid #376569;border-radius:.5rem;padding:.6rem 1rem">关闭</button></form>';
    document.body.append(guide);
  }
  guide.showModal();
});
const installedStyles = document.createElement('style');
installedStyles.textContent = '@media (display-mode: standalone) { [data-install] { display: none !important } }';
document.head.append(installedStyles);
