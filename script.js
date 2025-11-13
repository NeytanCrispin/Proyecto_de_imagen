// Estado de la aplicación
const state = {
    image: null,
    originalWidth: 0,
    originalHeight: 0,
    maintainRatio: true,
    quality: 85
};

// Elementos del DOM
const elements = {
    uploadArea: document.getElementById('uploadArea'),
    fileInput: document.getElementById('fileInput'),
    imagePreview: document.getElementById('imagePreview'),
    originalImage: document.getElementById('originalImage'),
    originalSize: document.getElementById('originalSize'),
    resetBtn: document.getElementById('resetBtn'),
    widthInput: document.getElementById('widthInput'),
    heightInput: document.getElementById('heightInput'),
    ratioToggle: document.getElementById('ratioToggle'),
    qualitySlider: document.getElementById('qualitySlider'),
    qualityValue: document.getElementById('qualityValue'),
    processBtn: document.getElementById('processBtn'),
    resultSection: document.getElementById('resultSection'),
    resizedImage: document.getElementById('resizedImage'),
    newSize: document.getElementById('newSize'),
    finalQuality: document.getElementById('finalQuality'),
    downloadBtn: document.getElementById('downloadBtn'),
    canvas: document.getElementById('canvas')
};

// Event Listeners
elements.uploadArea.addEventListener('click', () => {
    elements.fileInput.click();
});

elements.fileInput.addEventListener('change', handleFileUpload);
elements.resetBtn.addEventListener('click', resetApp);
elements.widthInput.addEventListener('input', handleWidthChange);
elements.heightInput.addEventListener('input', handleHeightChange);
elements.ratioToggle.addEventListener('click', toggleRatio);
elements.qualitySlider.addEventListener('input', handleQualityChange);
elements.processBtn.addEventListener('click', processImage);
elements.downloadBtn.addEventListener('click', downloadImage);

// Funciones principales
function handleFileUpload(e) {
    const file = e.target.files[0];
    
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecciona un archivo de imagen válido');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (event) => {
        const img = new Image();
        
        img.onload = () => {
            state.image = img;
            state.originalWidth = img.width;
            state.originalHeight = img.height;
            
            // Mostrar preview
            elements.originalImage.src = event.target.result;
            elements.originalSize.textContent = `${img.width} × ${img.height} px`;
            
            // Mostrar sección de preview
            elements.uploadArea.classList.add('hidden');
            elements.imagePreview.classList.remove('hidden');
            
            // Habilitar controles
            elements.widthInput.disabled = false;
            elements.heightInput.disabled = false;
            elements.ratioToggle.disabled = false;
            elements.qualitySlider.disabled = false;
            elements.processBtn.disabled = false;
            
            // Establecer valores iniciales
            elements.widthInput.value = img.width;
            elements.heightInput.value = img.height;
            
            // Ocultar resultado anterior
            elements.resultSection.classList.add('hidden');
        };
        
        img.src = event.target.result;
    };
    
    reader.readAsDataURL(file);
}

function handleWidthChange(e) {
    const width = parseInt(e.target.value) || 0;
    
    if (state.maintainRatio && state.originalWidth > 0) {
        const ratio = state.originalHeight / state.originalWidth;
        const newHeight = Math.round(width * ratio);
        elements.heightInput.value = newHeight;
    }
}

function handleHeightChange(e) {
    const height = parseInt(e.target.value) || 0;
    
    if (state.maintainRatio && state.originalHeight > 0) {
        const ratio = state.originalWidth / state.originalHeight;
        const newWidth = Math.round(height * ratio);
        elements.widthInput.value = newWidth;
    }
}

function toggleRatio() {
    state.maintainRatio = !state.maintainRatio;
    elements.ratioToggle.classList.toggle('active');
}

function handleQualityChange(e) {
    state.quality = parseInt(e.target.value);
    elements.qualityValue.textContent = state.quality;
    
    // Actualizar el gradiente del slider
    const percentage = state.quality;
    e.target.style.background = `linear-gradient(to right, #9333ea 0%, #9333ea ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`;
}

function processImage() {
    const width = parseInt(elements.widthInput.value);
    const height = parseInt(elements.heightInput.value);
    
    if (!state.image || !width || !height) {
        alert('Por favor, ingresa valores válidos de ancho y alto');
        return;
    }
    
    // Mostrar estado de procesamiento
    elements.processBtn.disabled = true;
    elements.processBtn.classList.add('processing');
    elements.processBtn.innerHTML = `
        <div class="spinner"></div>
        Procesando...
    `;
    
    // Simular procesamiento asíncrono
    setTimeout(() => {
        const canvas = elements.canvas;
        const ctx = canvas.getContext('2d');
        
        // Configurar canvas
        canvas.width = width;
        canvas.height = height;
        
        // Configurar calidad de renderizado
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // Dibujar imagen redimensionada
        ctx.drawImage(state.image, 0, 0, width, height);
        
        // Convertir a imagen con calidad especificada
        const qualityValue = state.quality / 100;
        const resizedDataUrl = canvas.toDataURL('image/jpeg', qualityValue);
        
        // Mostrar resultado
        elements.resizedImage.src = resizedDataUrl;
        elements.newSize.textContent = `${width} × ${height} px`;
        elements.finalQuality.textContent = state.quality;
        elements.resultSection.classList.remove('hidden');
        
        // Restaurar botón
        elements.processBtn.disabled = false;
        elements.processBtn.classList.remove('processing');
        elements.processBtn.innerHTML = `
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Redimensionar Imagen
        `;
        
        // Scroll suave hacia el resultado
        elements.resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 300);
}

function downloadImage() {
    const width = elements.widthInput.value;
    const height = elements.heightInput.value;
    const quality = state.quality;
    
    const link = document.createElement('a');
    link.download = `resized_${width}x${height}_q${quality}.jpg`;
    link.href = elements.resizedImage.src;
    link.click();
}

function resetApp() {
    // Resetear estado
    state.image = null;
    state.originalWidth = 0;
    state.originalHeight = 0;
    state.maintainRatio = true;
    state.quality = 85;
    
    // Limpiar input de archivo
    elements.fileInput.value = '';
    
    // Mostrar área de carga
    elements.uploadArea.classList.remove('hidden');
    elements.imagePreview.classList.add('hidden');
    
    // Deshabilitar controles
    elements.widthInput.disabled = true;
    elements.heightInput.disabled = true;
    elements.ratioToggle.disabled = true;
    elements.qualitySlider.disabled = true;
    elements.processBtn.disabled = true;
    
    // Limpiar valores
    elements.widthInput.value = '';
    elements.heightInput.value = '';
    elements.qualitySlider.value = 85;
    elements.qualityValue.textContent = '85';
    
    // Resetear toggle
    elements.ratioToggle.classList.add('active');
    
    // Resetear slider de calidad
    elements.qualitySlider.style.background = 'linear-gradient(to right, #9333ea 0%, #9333ea 85%, #e5e7eb 85%, #e5e7eb 100%)';
    
    // Ocultar resultado
    elements.resultSection.classList.add('hidden');
}

// Inicialización
function init() {
    // Configurar toggle inicial
    elements.ratioToggle.classList.add('active');
    
    // Configurar slider de calidad inicial
    elements.qualitySlider.style.background = 'linear-gradient(to right, #9333ea 0%, #9333ea 85%, #e5e7eb 85%, #e5e7eb 100%)';
}

// Ejecutar inicialización cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}