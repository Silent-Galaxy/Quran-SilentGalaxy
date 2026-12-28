export function byId(id) {
    return typeof document !== 'undefined' ? document.getElementById(id) : null;
}

export function showToast(message, type = 'info', duration = 3000) {
    const container = byId('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `m3-toast toast-${type}`;
    const iconMap = {
        success: 'fa-circle-check',
        error: 'fa-triangle-exclamation',
        info: 'fa-circle-info'
    };
    const icon = document.createElement('i');
    icon.className = `fa-solid ${iconMap[type] || iconMap.info}`;

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    toast.append(icon, textSpan);
    container.appendChild(toast);

    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => toast.classList.add('show'));
    } else {
        toast.classList.add('show');
    }
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 260);
    }, duration);
}

export function togglePopup(id, forceState = null) {
    const el = byId(id);
    if (!el) return false;
    const isOpen = forceState === null
        ? el.classList.toggle('active-popup')
        : (el.classList.toggle('active-popup', forceState), forceState);
    el.setAttribute('aria-hidden', String(!isOpen));
    return isOpen;
}

export function closeAllPopups() {
    document.querySelectorAll('.active-popup').forEach((el) => {
        el.classList.remove('active-popup');
        el.setAttribute('aria-hidden', 'true');
    });
}

export function triggerFileDownload(url, fileName) {
    if (!url || typeof document === 'undefined') return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.mp3`;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
}

export async function downloadAudioBatch(items, buildFileName, isCancelled, delayMs = 650) {
    for (const item of items) {
        if (isCancelled?.()) break;
        triggerFileDownload(item.audio, buildFileName(item));
        await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
}