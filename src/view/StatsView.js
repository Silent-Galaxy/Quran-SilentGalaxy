import { escapeHtml } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class StatsView {
    constructor(languageManager) {
        this.lang = languageManager;
    }

    renderShell() {
        const container = byId('stats-modal-body');
        if (!container) return;

        const t = (k) => escapeHtml(this.lang.t(k));
        container.innerHTML = `
            <h3 class="modal-title"><i class="fa-solid fa-chart-pie"></i> <span>${t('statsTitle')}</span></h3>
            <p class="setting-hint" style="margin-bottom: 15px;">${t('statsSubtitle')}</p>
            <div class="stats-badge">
                <i class="fa-solid fa-clock"></i>
                <span>${t('statTimeLabel')} <strong id="stat-time">0</strong></span>
            </div>
            <div class="stats-badge">
                <i class="fa-solid fa-wifi"></i>
                <span>${t('statDataLabel')} <strong id="stat-data">0</strong></span>
            </div>
            <div class="stats-badge">
                <i class="fa-solid fa-book-open"></i>
                <span>${t('statReadLabel')} <strong id="stat-read-count">0</strong></span>
            </div>
            <div class="stats-badge">
                <i class="fa-solid fa-database"></i>
                <span>${t('statCacheLabel')} <strong id="stat-cache-count">0</strong></span>
            </div>
            <div class="stats-badge">
                <i class="fa-solid fa-list-ol"></i>
                <span>${t('statQuranInfo')}</span>
            </div>
            <div class="modal-footer-actions">
                <button class="btn-text" id="reset-stats-btn" type="button" style="flex:1;">${t('resetStatsBtn')}</button>
                <button class="btn-text btn-primary" id="close-stats-btn" type="button" style="flex:1;">${t('confirmBtn')}</button>
            </div>
        `;
    }

    updateAll(state, cacheCount) {
        this.updateTime(state.appUsageSeconds);
        this.updateNetworkBytes(state.downloadedBytes);
        this.updateReadCount(state.totalAyahsRead);
        this.updateCacheCount(cacheCount);
    }

    updateTime(seconds) {
        const el = byId('stat-time');
        if (!el) return;
        const mins = this.lang.formatNumber(Math.floor(seconds / 60));
        const secs = this.lang.formatNumber(seconds % 60);
        el.textContent = `${mins} ${this.lang.t('unitMinute')} ${this.lang.t('andWord')} ${secs} ${this.lang.t('unitSecond')}`;
    }

    updateNetworkBytes(bytes) {
        const el = byId('stat-data');
        if (!el) return;
        const mb = this.lang.formatDecimal(bytes / (1024 * 1024), 2);
        el.textContent = `${mb} ${this.lang.t('unitMB')}`;
    }

    updateReadCount(count) {
        const el = byId('stat-read-count');
        if (el) el.textContent = `${this.lang.formatNumber(count)} ${this.lang.t('ayahUnit')}`;
    }

    updateCacheCount(count) {
        const el = byId('stat-cache-count');
        if (el) el.textContent = `${this.lang.formatNumber(count)} ${this.lang.t('unitSurah')}`;
    }
}