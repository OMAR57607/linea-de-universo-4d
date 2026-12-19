// Línea de Universo 4D · js/audio.js
// Sonido: temas de música de la batalla y sintetizador (Web Audio, sin archivos externos).
// Se carga como script clásico, en el orden indicado en index.html: comparte el ámbito global con los demás archivos.

/**
 * SINTETIZADOR DE AUDIO WEB AUDIO API (Sin archivos externos)
 */
/**
 * Música de la batalla, generada en el navegador (sin archivos). Cada tema es solo datos:
 * bpm · root: nota MIDI de la tónica · scale: semitonos de la escala · prog: grado de la escala de cada acorde (uno por compás)
 * arp: orden de las notas del acorde en el arpegio · lead: melodía de 16 pasos (grados sobre el acorde; null = silencio)
 * wave: forma de onda de bajo, arpegio y melodía
 */
const BATTLE_MUSIC = {
    battle:  { bpm: 96,  root: 50, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 4], arp: [0, 2, 4, 2], wave: ['triangle', 'sine', 'triangle'],
               lead: [4, null, null, 2, null, null, 4, null, 5, null, 4, null, 2, null, null, null] },          // re menor: grave y espacial
    battle2: { bpm: 84,  root: 53, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 5, 4], arp: [0, 2, 4, 7], wave: ['triangle', 'triangle', 'sine'],
               lead: [2, null, 4, null, 5, null, 4, null, 2, null, null, 1, 0, null, null, null] },             // fa mayor: lenta y luminosa
    battle3: { bpm: 126, root: 52, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 0, 5, 6], arp: [0, 4, 2, 4], wave: ['sawtooth', 'square', 'triangle'],
               lead: [0, null, 2, 4, null, 4, null, 2, 7, null, 4, null, 2, 4, null, null] },                   // mi menor: rápida, con pulso
    battle4: { bpm: 104, root: 48, scale: [0, 2, 4, 6, 7, 9, 11], prog: [0, 1, 4, 1], arp: [0, 4, 2, 6], wave: ['triangle', 'sine', 'triangle'],
               lead: [4, null, null, 3, null, null, 6, null, null, 4, null, null, 1, null, null, null] },        // do lidio: ambigua, sin resolver
    // Campaña: tres épocas (el aire, la órbita y el futuro lejano)
    voyage1: { bpm: 112, root: 55, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], arp: [0, 2, 4, 7], wave: ['triangle', 'square', 'triangle'],
               lead: [0, null, 2, 4, null, 2, 4, null, 5, null, 4, null, 2, null, null, null] },                // sol mayor: luminosa, de aventura
    voyage2: { bpm: 100, root: 50, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 6, 4], arp: [0, 4, 2, 4], wave: ['triangle', 'sine', 'triangle'],
               lead: [4, null, null, 2, null, 4, null, null, 6, null, 4, null, 2, null, null, null] },          // re dórico: abierta, de espacio
    voyage3: { bpm: 88,  root: 47, scale: [0, 2, 4, 6, 7, 9, 11], prog: [0, 1, 0, 4], arp: [0, 4, 6, 4], wave: ['sine', 'triangle', 'sine'],
               lead: [6, null, null, null, 4, null, null, 3, null, null, null, 1, null, null, null, null] }     // si lidio: lenta y extraña
};
class CosmicSynth {
    constructor() {
        this.enabled = true;
        this.ctx = null;
        this.musicOn = true;   // música de la batalla; se recuerda en este dispositivo
        try { this.musicOn = localStorage.getItem('lu4d_music') !== '0'; } catch (e) { /* sin almacenamiento */ }
        this.mus = null;       // secuenciador en marcha: { theme, level, step, next, timer }
        this.pan = 0;          // posición estéreo (−1 a 1) y desafinación del efecto que se está generando
        this.det = 1;
    }
    /** Salida de los efectos: directa, o por un paneo estéreo si el efecto tiene posición en el carril */
    dest() {
        if (!this.pan || !this.ctx.createStereoPanner) return this.ctx.destination;
        const p = this.ctx.createStereoPanner();
        p.pan.value = this.pan; p.connect(this.ctx.destination);
        return p;
    }
    init() {
        if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
    playTone(freq, duration = 0.25, type = 'sine', gainVal = 0.14) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            // Ignorar restricciones de audio antes de interacción
        }
    }
    playChord(freqs, duration = 0.6) {
        freqs.forEach((f, idx) => {
            setTimeout(() => this.playTone(f, duration, 'triangle', 0.1), idx * 55);
        });
    }
    /** Barrido de tono (de f0 a f1): disparos, saltos y caídas. «at» lo retrasa en segundos */
    sweep(f0, f1, dur = 0.15, type = 'square', gainVal = 0.06, at = 0) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const t0 = this.ctx.currentTime + at, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(f0 * this.det, t0);
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * this.det), t0 + dur);
            gain.gain.setValueAtTime(gainVal, t0);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
            osc.connect(gain); gain.connect(this.dest());
            osc.start(t0); osc.stop(t0 + dur);
        } catch (e) { /* audio no disponible */ }
    }
    /** Ráfaga de ruido filtrado: golpes y explosiones */
    noise(dur = 0.1, gainVal = 0.08, cutoff = 1800, at = 0) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            if (!this.noiseBuf) {   // un segundo de ruido blanco, generado una sola vez
                this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
                const d = this.noiseBuf.getChannelData(0);
                for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            }
            const t0 = this.ctx.currentTime + at, src = this.ctx.createBufferSource(), flt = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
            src.buffer = this.noiseBuf;
            flt.type = 'lowpass'; flt.frequency.setValueAtTime(cutoff, t0); flt.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff * 0.2), t0 + dur);
            gain.gain.setValueAtTime(gainVal, t0);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
            src.connect(flt); flt.connect(gain); gain.connect(this.dest());
            src.start(t0, Math.random() * 0.5, dur);
        } catch (e) { /* audio no disponible */ }
    }
    /**
     * Efectos del modo batalla, por nombre. Los que pueden repetirse muchas veces por segundo
     * (golpes, bajas) tienen un intervalo mínimo para no saturar.
     */
    fx(name, n = 0, x = null) {
        if (!this.enabled) return;
        const now = performance.now(), gap = { hit: 90, hit1: 80, hit2: 100, hit3: 130, kill: 110, base: 160, jump: 80, swallow: 120, flip: 120, full: 4000, aged: 300, shot: 70, pick: 90 }[name];
        this.last = this.last || {};
        if (gap && now - (this.last[name] || 0) < gap) return;
        this.last[name] = now;
        const seq = (notes, step, dur, type, g) => notes.forEach((f, i) => this.sweep(f, f, dur, type, g, i * step));
        // Los sonidos que se repiten mucho varían un poco de tono y suenan desde su lugar en el carril (x de 0 a 1)
        this.pan = x == null ? 0 : (Math.max(0, Math.min(1, x)) * 2 - 1) * 0.7;
        this.det = /^(hit|kill|deploy|jump)/.test(name) ? 0.96 + Math.random() * 0.08 : 1;
        try { this.fxPlay(name, n, seq); } finally { this.pan = 0; this.det = 1; }
    }
    fxPlay(name, n, seq) {
        switch (name) {
            case 'hit1':    this.sweep(900, 500, 0.04, 'square', 0.022); break;                                              // golpe ligero
            case 'hit2':    this.noise(0.05, 0.035, 2400); this.sweep(260, 130, 0.06, 'square', 0.026); break;               // golpe medio
            case 'hit3':    this.noise(0.12, 0.06, 900); this.sweep(140, 55, 0.14, 'sawtooth', 0.05); break;                 // golpe pesado o de área
            case 'full':    seq([783.99, 1046.5], 0.07, 0.1, 'sine', 0.04); break;
            case 'aged':    this.sweep(600, 200, 0.35, 'sine', 0.05); break;
            case 'tick':    this.sweep(440, 440, 0.05, 'square', 0.035); break;
            case 'select':  this.sweep(520, 620, 0.05, 'square', 0.04); break;
            case 'deploy':  this.sweep(260 + n * 60, 620 + n * 90, 0.09, 'square', 0.05); break;
            case 'hit':     this.noise(0.05, 0.035, 2400); this.sweep(240, 130, 0.05, 'square', 0.025); break;
            case 'kill':    this.noise(0.14, 0.06, 1600); this.sweep(520, 90, 0.16, 'sawtooth', 0.04); break;
            case 'base':    this.noise(0.2, 0.09, 700); this.sweep(150, 45, 0.22, 'sine', 0.14); break;
            case 'upgrade': seq([392, 523.25, 659.25, 783.99], 0.07, 0.12, 'square', 0.05); break;
            case 'boom':    this.noise(1.1, 0.16, 2600); this.sweep(420, 30, 0.9, 'sawtooth', 0.09); break;
            case 'right':   seq([987.77, 1318.51], 0.08, 0.16, 'square', 0.05); this.noise(0.3, 0.05, 5000, 0.1); break;
            case 'wrong':   this.sweep(220, 110, 0.3, 'sawtooth', 0.06); break;
            case 'alarm':   seq([660, 520, 660, 520], 0.16, 0.13, 'square', 0.045); break;
            case 'worm':    this.sweep(180, 1400, 0.45, 'sine', 0.09); this.sweep(1400, 700, 0.3, 'sine', 0.05, 0.45); break;
            case 'jump':    this.sweep(1100, 300, 0.1, 'sine', 0.06); break;
            case 'swallow': this.sweep(420, 35, 0.35, 'sine', 0.1); break;
            case 'flip':    this.sweep(300, 900, 0.12, 'triangle', 0.07); this.sweep(900, 300, 0.14, 'triangle', 0.07, 0.12); break;
            case 'rogue':   this.sweep(170, 38, 1.0, 'sine', 0.16); this.noise(0.9, 0.04, 400); break;
            case 'ice':     seq([1568, 1318.51, 1046.5, 783.99], 0.09, 0.25, 'sine', 0.05); break;
            case 'special': this.sweep(220, 1320, 0.25, 'triangle', 0.09); this.noise(0.3, 0.06, 3000, 0.1); seq([659.25, 987.77], 0.08, 0.2, 'square', 0.045); break;
            case 'foesp':   this.sweep(320, 45, 0.6, 'sawtooth', 0.11); this.noise(0.6, 0.08, 500); break;
            case 'magnetar': this.sweep(60, 2200, 0.5, 'sawtooth', 0.07); this.noise(0.4, 0.05, 6000, 0.3); break;
            case 'anti':    seq([1318.51, 987.77, 1318.51, 1567.98], 0.07, 0.18, 'triangle', 0.05); this.noise(0.35, 0.03, 7000, 0.2); break;   // empieza la antimateria
            case 'annih':   this.noise(0.18, 0.08, 6500); this.sweep(1800, 3600, 0.12, 'sine', 0.06); this.sweep(240, 60, 0.2, 'triangle', 0.07); break;   // un par se aniquila
            case 'flare':   this.noise(0.22, 0.09, 5200); this.sweep(2400, 300, 0.2, 'square', 0.05); break;
            case 'quasar':  this.sweep(90, 720, 0.8, 'sawtooth', 0.08); this.noise(0.8, 0.04, 1200); break;
            case 'multi':   seq([392, 415.3, 523.25, 554.37, 783.99], 0.09, 0.3, 'triangle', 0.05); this.sweep(200, 1200, 0.5, 'sine', 0.04, 0.1); break;
            case 'wave':    this.sweep(110, 165, 0.35, 'sawtooth', 0.06); this.sweep(110, 196, 0.45, 'sawtooth', 0.06, 0.4); break;
            case 'boss':    this.sweep(90, 60, 0.7, 'sawtooth', 0.1); this.noise(0.5, 0.06, 500); break;
            case 'danger':  seq([880, 880, 880], 0.14, 0.08, 'square', 0.05); break;
            case 'win':     seq([523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5], 0.11, 0.2, 'square', 0.055); this.sweep(1046.5, 1046.5, 0.6, 'triangle', 0.08, 0.66); break;
            case 'lose':    seq([392, 329.63, 261.63, 196], 0.18, 0.3, 'sawtooth', 0.05); break;
            case 'shot':    this.sweep(1250, 620, 0.045, 'square', 0.016); break;                                            // disparo de la campaña
            case 'pick':    this.sweep(880, 1320, 0.05, 'sine', 0.03); break;                                                // energía recogida
        }
    }

    // ---------- Música ----------
    /**
     * Pone en marcha (o ajusta) la música del tema dado. level: 0 calma · 1 oleada o fenómeno · 2 peligro.
     * Se puede llamar en cada cuadro: solo actúa si cambia el tema o el nivel.
     */
    music(key, level = 0) {
        const theme = BATTLE_MUSIC[key];
        if (!theme || !this.enabled || !this.musicOn) { this.stopMusic(); return; }
        if (this.mus && this.mus.theme === theme) { this.mus.level = level; return; }
        this.stopMusic();
        this.init();
        if (!this.ctx) return;
        try {
            if (!this.musicGain) { this.musicGain = this.ctx.createGain(); this.musicGain.connect(this.ctx.destination); }
            this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.musicGain.gain.setValueAtTime(1, this.ctx.currentTime);
            const m = this.mus = { theme, level, step: 0, next: this.ctx.currentTime + 0.08, timer: 0 };
            // Programador con adelanto: cada 100 ms deja escritas las notas de los próximos 0.3 s
            m.timer = setInterval(() => {
                if (this.mus !== m || document.hidden || this.ctx.state !== 'running') return;
                const now = this.ctx.currentTime;
                if (m.next < now) m.next = now + 0.05;   // tras una pausa del navegador se retoma sin amontonar notas
                while (m.next < now + 0.3) {
                    this.musicStep(m, m.next);
                    m.next += 60 / (theme.bpm * (m.level === 2 ? 1.12 : 1)) / 4;   // semicorcheas
                    m.step++;
                }
            }, 100);
        } catch (e) { this.mus = null; }
    }
    stopMusic() {
        if (!this.mus) return;
        clearInterval(this.mus.timer);
        this.mus = null;
        try { this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08); } catch (e) { /* sin audio */ }
    }
    /** Baja o repone el volumen de la música (0 a 1) sin detenerla: pausas por pregunta */
    duck(v) {
        if (!this.mus || !this.musicGain) return;
        try { this.musicGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.15); } catch (e) { /* sin audio */ }
    }
    setMusic(on) {
        this.musicOn = on;
        try { localStorage.setItem('lu4d_music', on ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
        if (!on) this.stopMusic();
    }
    /** Una nota de la música: sale por el volumen propio de la música, no por el de los efectos */
    mNote(freq, t0, dur, type, g) {
        const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(g, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain); gain.connect(this.musicGain);
        osc.start(t0); osc.stop(t0 + dur + 0.02);
    }
    mNoise(t0, dur, g, cutoff) {
        if (!this.noiseBuf) return;   // se crea con el primer efecto de ruido
        const src = this.ctx.createBufferSource(), flt = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
        src.buffer = this.noiseBuf; flt.type = 'highpass'; flt.frequency.value = cutoff;
        gain.gain.setValueAtTime(g, t0); gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(flt); flt.connect(gain); gain.connect(this.musicGain);
        src.start(t0, Math.random() * 0.5, dur);
    }
    /** Escribe lo que suena en un paso (semicorchea): bajo, arpegio, melodía y percusión según el nivel de tensión */
    musicStep(m, t0) {
        try {
            const T = m.theme, L = m.level, s = m.step % 16, bar = Math.floor(m.step / 16), chord = T.prog[bar % T.prog.length];
            const sd = 60 / T.bpm / 4;
            const freq = (deg, oct) => { const i = chord + deg, midi = T.root + 12 * (Math.floor(i / 7) + oct) + T.scale[((i % 7) + 7) % 7]; return 440 * Math.pow(2, (midi - 69) / 12); };
            // Bajo: dos notas por compás en calma, cuatro con tensión y corcheas en peligro
            if (s % (L === 2 ? 2 : L === 1 ? 4 : 8) === 0) this.mNote(freq(0, L === 2 && s % 4 === 2 ? 0 : -1), t0, sd * (L === 2 ? 1.8 : 3.5), T.wave[0], T.wave[0] === 'sawtooth' ? 0.035 : 0.06);
            // Arpegio: negras en calma, corcheas con tensión
            if (s % (L ? 2 : 4) === 0) { const k = (s / (L ? 2 : 4)) % T.arp.length; this.mNote(freq(T.arp[k], 0), t0, sd * 1.8, T.wave[1], T.wave[1] === 'square' ? 0.014 : 0.03); }
            // Melodía: solo con tensión; en compases alternos, para que respire
            if (L >= 1 && bar % 2 === 0 && T.lead[s] != null) this.mNote(freq(T.lead[s], 1), t0, sd * 2.6, T.wave[2], 0.028);
            // Percusión: bombo y platillo con tensión; caja en peligro
            if (L >= 1) {
                if (s % 8 === 0 || (L === 2 && s % 4 === 0)) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.setValueAtTime(120, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.12); g.gain.setValueAtTime(0.11, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14); o.connect(g); g.connect(this.musicGain); o.start(t0); o.stop(t0 + 0.16); }
                if (s % 4 === 2) this.mNoise(t0, 0.04, 0.02, 6000);
                if (L === 2 && s % 8 === 4) this.mNoise(t0, 0.1, 0.045, 1800);
            }
        } catch (e) { /* audio no disponible */ }
    }
}
const sfx = new CosmicSynth();
