export function showToast(message, type = 'info', duration = 2500) {
  const container = document.getElementById('toastContainer');
  const icons = {
    info: 'info',
    success: 'check-circle',
    error: 'alert-circle',
    warning: 'alert-triangle'
  };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i data-lucide="${icons[type] || 'info'}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
  container.appendChild(toast);
  if (typeof lucide !== 'undefined') lucide.createIcons();
  requestAnimationFrame(() => toast.classList.add('toast-enter'));
  setTimeout(() => {
    toast.classList.remove('toast-enter');
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
