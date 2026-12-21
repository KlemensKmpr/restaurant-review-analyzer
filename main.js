// Elemente aus der HTML holen, wie in demo.js aber ohne die $-Abkürzung Variante
const reviewInput = document.querySelector("#reviews");
const analyseButton = document.querySelector("#analyse");
const resultsBox = document.querySelector("#results");
const statusText = document.querySelector("#status");

console.log("main.js läuft!");

let classifier;  // try/catch wie in demo.js, damit ein Fehler angezeigt wird statt ewig "wird geladen"
try {
    const { pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2"); // Bibliothek erst hier laden wie in demo.js, damit Fehler abgefangen werden
    // Modell laden (dauert beim ersten Mal etwas)
    // mehrsprachiges Modell, damit auch deutsche Bewertungen verarbeitet werden können, den Tipp habe ich von Claude bekommen
    classifier = await pipeline("zero-shot-classification", "Xenova/mDeBERTa-v3-base-xnli-multilingual-nli-2mil7");
    console.log("Modell geladen!");
    statusText.textContent = "Modell bereit. Bewertungen einfügen und auf Analysieren klicken.";
    analyseButton.disabled = false; // Button entsperren wenn es fertig geladen hat
} catch (error) {
    statusText.textContent = "Fehler: Das Modell konnte nicht geladen werden. Internetverbindung prüfen und Seite neu laden.";
    console.log(error);
}

// Kategorien aus meiner Erfahrung in der Gastro, Lautstärke weil sich Gäste bei uns oft beschweren
const labels = ["Essen und Geschmack", "Service und Freundlichkeit", "Preis und Kosten", "Wartezeit und Geschwindigkeit", "Sauberkeit und Hygiene", "Lautstärke und Musik", "Ambiente und Einrichtung"];

analyseButton.addEventListener("click", async () => {
    const text = reviewInput.value.trim();
    const lines = text.split("\n")
    resultsBox.textContent = ""; // Bevor analysiert wird werden die alten Ergebnisse gelöscht

    const anzahl = {} // Zähler für die Übersicht  
    const unzufrieden = {}
    for (const label of labels) {
        anzahl[label] = 0; // alle Zähler auf 0 setzen
        unzufrieden[label] = 0;
    }
    let nummer = 0; // Zähler die wievielte Berwertung gerade dran ist und let statt const, weil der Wert hochgezählt wird
    // nur echte Bewertungen zählen, ohne Leerzeilen
    let gesamt = 0;
    for (const line of lines) {
        if (line.trim() !== "") {
            gesamt = gesamt + 1;
        }
    }
     // wenn nichts eingegeben wurde, Hinweis zeigen und abbrechen
    if (gesamt === 0) {
        statusText.textContent = "Bitte zuerst Bewertungen einfügen.";
        return;
    }
    analyseButton.disabled = true; // spert den Button während die Analyse läuft
    // jede Bewertung einzeln vom Modell einordnen lassen
    for (const line of lines) {
        // leere Zeilen überspringen
        if (line.trim() === "") {
            continue;
        }     
        nummer = nummer + 1; 
        statusText.textContent = "Analysiere " + nummer + " von " + gesamt + " …"; // Fortschritt anzeigen, damit der Nutzer sieht, dass die App arbeitet
        // Bei multi_label und hypothesis_template kam der Tipp von Claude damit die drei Kategorien auf Deutsch und einzeln bewertet werden können 
        const result = await classifier(line, labels, { multi_label: true, hypothesis_template: "Diese Bewertung handelt von {}."  }); 
        const toplabel = result.labels[0]; // die erste Kategorie in labels passt am besten
        // ein neues div für jede Bewertung, wie in demo.js aber jedoch ohne die Balken
        const row = document.createElement('div');
        // zweiter Aufruf: positiv oder negativ, ohne multi_label, damit sich das Modell für eins entscheidet
        const sentiment = await classifier(line, ["zufrieden", "unzufrieden"], {hypothesis_template: "Der Gast war {}."});
        const mood = sentiment.labels[0]; // das wahrscheinlichere von beiden
        // für die Übersicht mitzählen
        anzahl[toplabel] = anzahl[toplabel] + 1;
        if (mood === "unzufrieden") {
            unzufrieden[toplabel] = unzufrieden[toplabel] + 1;
        }
        row.textContent = line + " → " + toplabel + " → " + mood;
        resultsBox.append(row);

        console.log(result);
    }
    statusText.textContent = "Fertig! " + gesamt + " Bewertungen analysiert.";
    analyseButton.disabled = false; // Button wieder freigeben
    // Überschrift für die Übersicht, erst nach der Schleife, wenn alle Zahlen fertig sind
const heading = document.createElement("h2");
heading.textContent = "Übersicht nach Kategorien";              
resultsBox.append(heading); 
// Übersicht: eine Zeile pro Kategorie
for (const label of labels) {
    // Kategorien ohne Bewertung überspringen
    if (anzahl[label] === 0) {
        continue;
    }
    // Zeile für die Übersicht erstellen und anhängen
    const summary = document.createElement("div");
    summary.textContent = label + ": " + anzahl[label] + " Bewertungen, davon " + unzufrieden[label] + " unzufrieden";
    resultsBox.append(summary);
}
});







