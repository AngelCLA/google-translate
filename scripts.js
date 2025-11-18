import {$} from './dom.js';

class GoogleTranslator {
    static SUPPORTED_LANGUAGES = [
        'es', 'en', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ru'
    ];
    static FULL_LANGUAGE_CODES = {
        es: 'es-MX',
        en: 'en-US',
        fr: 'fr-FR',
        de: 'de-DE',
        it: 'it-IT',
        pt: 'pt-PT',
        zh: 'zh-CN',
        ja: 'ja-JP',
        ru: 'ru-RU'
    };

    static DEFAULT_SOURCE_LANGUAGE = 'es'
    static DEFAULT_TARGET_LANGUAGE = 'en'

    constructor() {
        this.init()
        this.setUpEventListeners()

        this.currentTranslation = null
        this.currentTranslator = null
        this.currentTranslationKey = null
        this.currentDetector = null
    } 

    init() {
        //Recuperamos los elementos del DOM que necesitamos
        this.inputText = $('#input-text');
        this.outputText = $('#output-text');

        this.sourceLanguage = $('#source-language');
        this.targetLanguage = $('#target-language');
        this.swapLanguages = $('#swap-languages');

        this.micButton = $('#mic-button');
        this.speakerButton = $('#speaker-button');
        this.copyButton = $('#copy-button');

        //Configuracion inicial
        this.targetLanguage.value = GoogleTranslator.DEFAULT_TARGET_LANGUAGE;
        
        // Verificar si el usuraio tiene acceso a la API de traduccion
        this.checkAPISupport()
    }
    checkAPISupport() {
    this.hasNativeTranslator = "Translator" in window;
    this.hasNativeDetector = "LanguageDetector" in window;

    if (!this.hasNativeTranslator || !this.hasNativeDetector) {
        console.warn("El navegador no soporta la API nativa de traducción o detección de idiomas.");
    }else {
        console.log("El navegador soporta la API nativa de traducción y detección de idiomas.");
    }
}
    setUpEventListeners() {
        this.inputText.addEventListener('input', () =>{
            // Contador de Letras
            // Traducir el Texto con Debounce
            this.debounceTranslate();
        } );
        this.sourceLanguage.addEventListener('change', () => this.translate());
        this.targetLanguage.addEventListener('change', () => this.translate());
    
        this.swapLanguages.addEventListener('click', () => this.swapSelectedLanguages());
    }
    debounceTranslate(){
        clearTimeout(this.translationTimeout);
        this.translationTimeout = setTimeout(() => this.translate(), 500);
        }

    async getTranslation(text){
        const sourceLanguage = this.sourceLanguage.value;
        const targetLanguage = this.targetLanguage.value;

        if(sourceLanguage === targetLanguage){
            return text
        }
        try{
            const status = await window.Translator.availability({
                sourceLanguage,
                targetLanguage
            })
            if(!status === 'unavailable'){
                throw new Error (`Traduccion de ${sourceLanguage} a ${targetLanguage} no disponible.`)
        }
    }
    catch (error){
            throw new Error ('Error al verificar la disponibilidad de la traducción.')
        }

        // Realizar la traducción
        const translatorkey = `${sourceLanguage}-${targetLanguage}`;
        try {
            if (
            !this.currentTranslation || 
            this.currentTranslationKey === translatorkey
        ){
            this.currentTranslator = await window.Translator.create({
                sourceLanguage,
                targetLanguage,
                monitor: (monitor) => {
                    monitor.addEventListener("DownloadProgress", (e) => {
                        this.outputText.innerHTML = `<span class="loading">Descargando modelo${Math.floor(e.loaded * 100)}%</span>`;
                    });
                }
            });
        }
        this.currentTranslationKey = translatorkey;
        const translation = await this.currentTranslator.translate(text);
        return translation;
        }catch (error){
         console.error(error);
         return 'Error al traducir.';
        }
    }

    async translate() {
        const text = this.inputText.value.trim()
        if (!text) {
            this.outputText.textContent = ''
            return
        }

        this.outputText.textContent = 'Translating...'

        try {
            const transalation = await this.getTranslation(text)
            this.outputText.textContent = transalation
        } catch (error) {
            this.outputText.textContent = 'Error al traducir.'
        }
    }
    swapSelectedLanguages() {
        //Intercambiar los idiomas seleccionados
    }
}

const googleTranslator = new GoogleTranslator()