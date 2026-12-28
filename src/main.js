import { LanguageManager } from './language/LanguageManager.js';
import { AppStateModel } from './model/AppStateModel.js';
import { AudioEngineModel } from './model/AudioEngineModel.js';
import { QuranApiModel } from './model/QuranApiModel.js';
import { StorageModel } from './model/StorageModel.js';
import { DrawerView } from './view/DrawerView.js';
import { PlayerView } from './view/PlayerView.js';
import { SettingsView } from './view/SettingsView.js';
import { StatusBarView } from './view/StatusBarView.js';
import { StatsView } from './view/StatsView.js';
import { SurahView } from './view/SurahView.js';
import { HelpView } from './view/HelpView.js';
import { MarksRailView } from './view/MarksRailView.js';
import { AppController } from './controller/AppController.js';
import { PlayerController } from './controller/PlayerController.js';
import { SettingsController } from './controller/SettingsController.js';
import { SurahController } from './controller/SurahController.js';

function createApplication() {
    const storageModel = new StorageModel();
    const stateModel = new AppStateModel(storageModel);
    const lang = new LanguageManager(stateModel.get().uiLang);
    const apiModel = new QuranApiModel();

    let playerController = null;
    const audioModel = new AudioEngineModel(document.getElementById('audio-engine'), {
        onEnded: () => playerController?.handleAudioEnded(),
        onError: () => playerController?.handleAudioError(),
        onProgress: (cur, dur) => playerController?.handleAudioProgress(cur, dur)
    });

    const surahView = new SurahView(lang);
    const playerView = new PlayerView(lang);
    const drawerView = new DrawerView(lang);
    const settingsView = new SettingsView(lang);
    const statusBarView = new StatusBarView(lang);
    const statsView = new StatsView(lang);
    const helpView = new HelpView(lang);
    const marksRailView = new MarksRailView(lang);

    const surahController = new SurahController({
        stateModel,
        apiModel,
        surahView,
        drawerView,
        statsView,
        lang
    });

    playerController = new PlayerController({
        stateModel,
        apiModel,
        audioModel,
        playerView,
        surahView,
        statsView,
        lang,
        surahController
    });

    const settingsController = new SettingsController({
        stateModel,
        audioModel,
        settingsView,
        surahView,
        playerView,
        drawerView,
        statsView,
        lang,
        surahController,
        playerController,
        statusBarView,
        helpView,
        marksRailView
    });

    return new AppController({
        stateModel,
        lang,
        surahController,
        playerController,
        settingsController,
        drawerView,
        statsView,
        helpView,
        marksRailView
    });
}

async function startApp() {
    window.__QURAN_BOOTING = true;
    try {
        const app = createApplication();
        await app.bootstrap();
    } catch (err) {
        console.error('Quran Pro bootstrap failed:', err);
        const box = document.getElementById('file-protocol-warning');
        if (box) {
            box.style.display = 'block';
            box.textContent = `خطای اجرای برنامه: ${err?.message || err}`;
        }
    }
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}