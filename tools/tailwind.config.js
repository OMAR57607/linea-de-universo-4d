// Configuración de Tailwind para compilar css/tailwind.css (antes se cargaba desde el CDN en tiempo de ejecución).
// Identidad propia: paleta Doppler (azul = corrimiento al azul, coral = corrimiento al rojo), esquinas rectas y tipografía de instrumento.
// Para recompilar tras cambiar clases en index.html o js/: npm run build:css
module.exports = {
    content: ['./index.html', './js/**/*.js'],
    theme: { extend: {
        fontFamily: { sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'], mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'] },
        borderRadius: { lg: '4px', xl: '6px', '2xl': '8px', '3xl': '10px' },
        colors: {
            sky: { 200: '#c9ecff', 300: '#8fd8ff', 400: '#5cc8ff', 500: '#2fa8ea', 900: '#0c3a57', 950: '#07263a' },
            indigo: { 400: '#ffd166' },
            purple: { 200: '#ffd0c4', 300: '#ff9d85', 400: '#ff7a5c', 500: '#ff5a3c' }
        }
    } }
};
