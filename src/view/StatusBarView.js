import { AVAILABLE_QARIS } from '../model/ConfigModel.js';
import { escapeHtml } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

const MARKS_MODE_KEYS = {
    vivid: 'marksModeVivid',
    classic: 'marksModeClassic',
    normal: 'marksModeNormal',
    hidden: 'marksModeHidden'
};

export class StatusBarView {
    constructor(languageManager) {
        this.lang = languageManager;
    }

    getAudioChipInfo(state) {
        if (state.qari === 'fa.hedayatfarfooladvand') {
            return { icon: 'fa-language', text: this.lang.t('audioModeFooladvand'), accent: true };
        }
        if (state.spokenTranslation === 'fa.fooladvand') {
            return { icon: 'fa-arrows-rotate', text: this.lang.t('audioModeFooladvand'), accent: true };
        }
        if (state.spokenTranslation === 'fa.makarem') {
            return { icon: 'fa-arrows-rotate', text: this.lang.t('audioModeMakarem'), accent: true };
        }
        return { icon: 'fa-headphones', text: this.lang.t('audioModeArabicOnly'), accent: false };
    }

    render(state) {
        const bar = byId('active-status-bar');
        if (!bar || !state) return;

        const qariObj = AVAILABLE_QARIS.find((q) => q.id === state.qari);
        const qariShort = qariObj?.short || state.qari;
        const audio = this.getAudioChipInfo(state);
        const transLabel = state.showTranslation
            ? this.lang.t('statusTextTransCount', { count: this.lang.formatNumber(state.selectedTranslations?.length || 1) })
            : this.lang.t('statusTextTransOff');
        const marksLabel = this.lang.t('statusMarksPrefix', {
            mode: this.lang.t(MARKS_MODE_KEYS[state.marksMode] || 'marksModeVivid')
        });
        const resumeActive = Boolean(state.resumeOnStart && state.trackLastRead);
        const resumeLabel = this.lang.t(resumeActive ? 'statusResumeOn' : 'statusResumeOff');

        const chips = [
            { act: 'cycle-audio', icon: audio.icon, text: audio.text, cls: audio.accent ? 'is-accent' : '', tip: this.lang.t('audioModeLabel') },
            { act: 'open-reading', icon: 'fa-microphone', text: qariShort, cls: '', tip: this.lang.t('qariSection') },
            { act: 'toggle-trans', icon: 'fa-language', text: transLabel, cls: state.showTranslation ? '' : 'is-muted', tip: this.lang.t('showTransLabel') },
            { act: 'cycle-marks', icon: 'fa-sparkles', text: marksLabel, cls: state.marksMode === 'hidden' ? 'is-muted' : '', tip: this.lang.t('marksModeLabel') },
            { act: 'toggle-sidebars', icon: 'fa-table-columns', text: this.lang.t(state.showMarksSidebars ? 'statusRailsOn' : 'statusRailsOff'), cls: state.showMarksSidebars ? 'is-accent' : '', tip: this.lang.t('btnMarksSidebars') },
            { act: 'open-reading', icon: 'fa-bookmark', text: resumeLabel, cls: resumeActive ? '' : 'is-muted', tip: this.lang.t('trackingSection') }
        ];

        bar.innerHTML = chips.map((c) => `
            <button type="button" class="m3-status-chip ${c.cls}" data-status-action="${c.act}" title="${escapeHtml(c.tip)}">
                <i class="fa-solid ${c.icon}"></i><span>${escapeHtml(c.text)}</span>
            </button>`).join('');
    }
}