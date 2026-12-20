// import-Zeile aus demo.js übernommen
import { pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

// Elemente aus der HTML holen, wie in demo.js aber ohne die $-Abkürzung Variante
const reviewInput = document.querySelector("#reviews");
const analyseButton = document.querySelector("#analyse");
const resultsBox = document.querySelector("#results");

console.log("main.js läuft!");

// Modell laden (dauert beim ersten Mal etwas)
// mehrsprachiges Modell, damit auch deutsche Bewertungen verarbeitet werden können, den Tipp habe ich von Claude bekommen
const classifier = await pipeline("zero-shot-classification", "Xenova/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7");
console.log("Modell geladen!");
const labels = ["Essen", "Service", "Preis"];

analyseButton.addEventListener("click", async () => {
    const text = reviewInput.value.trim();
    const lines = text.split("\n")
    
    // jede Bewertung einzeln vom Modell einordnen lassen
    for (const line of lines) {
        // leere Zeilen überspringen
        if (line.trim() === "") {
            continue;
        }     
        const result = await classifier(line, labels, { multi_label: true, hypothesis_template: "Diese Bewertung handelt von {}."  });
        console.log(result);
    }
});







