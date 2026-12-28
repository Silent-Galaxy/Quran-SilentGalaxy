export function byId(id) {
    return typeof document !== 'undefined' ? document.getElementById(id) : null;
}

export function showToast(message, type = 'info', duration = 3000) {
    const container = byId('toast-container');
    if (!container || typeof document?.createElement !== 'function') return;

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
    const shouldOpen = forceState === null ? !el.classList.contains('active-popup') : Boolean(forceState);
    if (shouldOpen) el.classList.add('active-popup');
    else {
        el.classList.remove('active-popup');
        byId('m3-tooltip')?.classList?.remove('show');
        if (typeof document !== 'undefined' && el.contains?.(document.activeElement)) document.activeElement.blur?.();
    }
    el.setAttribute('aria-hidden', String(!shouldOpen));
    return shouldOpen;
}

export function closeAllPopups() {
    document.querySelectorAll('.active-popup').forEach((el) => togglePopup(el.id, false));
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

export function initTooltips() {
    if (typeof document === 'undefined' || !document.body || typeof window === 'undefined') return;
    if (document.body.dataset?.tooltipsBound) return;
    if (document.body.dataset) document.body.dataset.tooltipsBound = '1';

    const tip = document.createElement('div');
    tip.id = 'm3-tooltip';
    tip.className = 'm3-tooltip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);

    let targetEl = null;
    let timer = null;
    const hide = () => { clearTimeout(timer); targetEl = null; tip.classList.remove('show'); };

    const place = (el) => {
        const txt = el.getAttribute('title') || el.dataset?.tooltip;
        if (!txt) return hide();
        if (el.hasAttribute('title')) {
            el.dataset.tooltip = txt;
            el.setAttribute('aria-label', txt);
            el.removeAttribute('title');
        }
        tip.textContent = txt;
        tip.classList.add('show');
        const r = el.getBoundingClientRect();
        const tw = tip.offsetWidth;
        const th = tip.offsetHeight;
        const left = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + (r.width - tw) / 2));
        const top = r.top >= th + 14 ? r.top - th - 8 : r.bottom + 8;
        tip.style.left = `${Math.round(left)}px`;
        tip.style.top = `${Math.round(top)}px`;
    };

    const schedule = (el, delay = 140) => {
        if (!el || el.disabled || document.body.dataset?.tooltipsDisabled === '1') return;
        clearTimeout(timer);
        targetEl = el;
        timer = setTimeout(() => { if (targetEl === el) place(el); }, delay);
    };

    document.addEventListener('pointerover', (e) => {
        if (e.pointerType === 'touch') return;
        const el = e.target?.closest?.('[data-tooltip], [title]');
        if (el && el !== targetEl) schedule(el);
    });
    document.addEventListener('pointerout', (e) => {
        if (targetEl && !targetEl.contains(e.relatedTarget)) hide();
    });
    document.addEventListener('focusin', (e) => {
        if (e.target?.matches?.(':focus-visible')) schedule(e.target.closest('[data-tooltip], [title]'), 80);
    });
    document.addEventListener('focusout', hide);
    document.addEventListener('pointerdown', hide);
    window.addEventListener('scroll', hide, true);
}