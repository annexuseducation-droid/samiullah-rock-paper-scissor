// Replace with your Teachable Machine Model URL
const URL = "https://teachablemachine.withgoogle.com/models/F6JRL9gEZ/";

let model, maxPredictions;

// DOM Elements
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const browseBtn = document.getElementById("browseBtn");
const dropContent = document.getElementById("dropContent");
const previewContainer = document.getElementById("previewContainer");
const imagePreview = document.getElementById("imagePreview");
const removeBtn = document.getElementById("removeBtn");
const predictBtn = document.getElementById("predictBtn");
const statusBox = document.getElementById("statusBox");
const resultsContainer = document.getElementById("resultsContainer");

// Load the Image Model
async function initModel() {
    try {
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";

        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
        
        statusBox.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #34d399;"></i> Model loaded successfully. Ready for input!`;
        statusBox.style.background = "rgba(52, 211, 153, 0.1)";
        statusBox.style.borderColor = "rgba(52, 211, 153, 0.2)";
        statusBox.style.color = "#34d399";

        setupBlankResults();
    } catch (error) {
        statusBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: #f87171;"></i> Failed to load model. Check your internet or URL.`;
        statusBox.style.background = "rgba(248, 113, 113, 0.1)";
        statusBox.style.borderColor = "rgba(248, 113, 113, 0.2)";
        statusBox.style.color = "#f87171";
        console.error(error);
    }
}

// Set up empty skeleton rows for classes before prediction
async function setupBlankResults() {
    resultsContainer.innerHTML = "";
    const classNames = model.getClassLabels();
    
    classNames.forEach((className) => {
        const item = document.createElement("div");
        item.className = "class-result-item";
        item.innerHTML = `
            <div class="class-info">
                <span>${className}</span>
                <span class="class-percentage">0%</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: 0%;"></div>
            </div>
        `;
        resultsContainer.appendChild(item);
    });
}

// Event Listeners for Upload Interactivity
browseBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));

dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
    }
});

function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) {
        alert("Please upload a valid image file.");
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        dropContent.classList.add("hidden");
        previewContainer.classList.remove("hidden");
        predictBtn.disabled = false;
    };
    reader.readAsDataURL(file);
}

removeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    fileInput.value = "";
    imagePreview.src = "";
    previewContainer.classList.add("hidden");
    dropContent.classList.remove("hidden");
    predictBtn.disabled = true;
    if (model) setupBlankResults();
});

// Run Prediction
predictBtn.addEventListener("click", async () => {
    if (!model) return;

    predictBtn.disabled = true;
    predictBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...`;

    try {
        const prediction = await model.predict(imagePreview);
        
        // Sort predictions by highest probability
        prediction.sort((a, b) => b.probability - a.probability);

        resultsContainer.innerHTML = "";
        prediction.forEach((pred) => {
            const percentage = (pred.probability * 100).toFixed(1);
            const item = document.createElement("div");
            item.className = "class-result-item";
            item.innerHTML = `
                <div class="class-info">
                    <span>${pred.className}</span>
                    <span class="class-percentage">${percentage}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${percentage}%;"></div>
                </div>
            `;
            resultsContainer.appendChild(item);
        });

        statusBox.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #34d399;"></i> Analysis complete!`;
    } catch (error) {
        console.error(error);
        statusBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: #f87171;"></i> Error running prediction.`;
    }

    predictBtn.disabled = false;
    predictBtn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Run Analysis`;
});

// Initialize on Load
initModel();