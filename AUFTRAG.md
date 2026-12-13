# Übergabe-Prompt: Die Analysiswerkstatt (Ableitung und Integral, Klasse 11–13)

Erst lesen, dann `git pull`, dann am Stand im Repo weiterarbeiten. Gemeinsame Regeln: `DESIGNREGELN.md` im Repo hinnerk-1/nw-lernseiten (verbindlich). Schwesterprojekt: `hinnerk-1/funktionswerkstatt` (Klasse 5–13). Orientierung am Vorgehen der Modelle, aber nicht nachbauen: eigenes Design.

## Ziel
Ein zentrales Modell erklärt Ableitung und Integral. **Zunächst nur erklären:** keine Übungen, keine Aufgabenfelder. Fehlvorstellungen löst das Modell selbst auf, die Karten „Stimmt das?“ stellen es nur passend ein.

## Inhalt
- **Ableitung:** Graph von f mit Punkt P und Punkt Q (Abstand h). Sekante wird für h → 0 zur Tangente. Darunter der Graph von f′ mit dem Punkt (x₀ | f′(x₀)). Alltag: Tacho am Auto (Weg und Tempo).
- **Integral:** Ober- und Untersumme mit n Streifen auf [a; b], exaktes Integral, Gesamtfläche, darunter die Stammfunktionsschar F + C mit der Differenz F(b) − F(a). Alltag: Zufluss in eine Badewanne.
- Funktionen: x², x³, x³ − 3x, sin x, eˣ.

Fehlvorstellungen: f′(x) = 0 heißt nicht immer Extremum (x³ am Sattelpunkt), f′ ist nicht f, Tangente schneidet den Graphen mehrfach, Integral ist nicht gleich Fläche (negative Anteile), Stammfunktion ist nicht eindeutig (+C), mehr Streifen heißt nicht „immer größer“ (Ober- und Untersumme schließen den Wert ein).

## Gestaltung
Eigenes Design „Messprotokoll“: Millimeterpapier in warmem Cremeton, tiefes Petrol für f, Zinnober für Tangente und f′, Bernstein für positive Flächen, Schieferblau für negative; Zilla Slab, Public Sans, Overpass Mono.

## Technik
Statisch ohne Build: `index.html`, `style.css`, `app.js`. Repo `hinnerk-1/analysiswerkstatt`, GitHub Pages aus `main`.

## Stand
13.12.2026: Befunde aus Prüfbericht umgesetzt (exakte Klassifikation kritischer Stellen über `crit`, sauberes `sin x`-Regler-Snapping, Prüfkarten schalten Ebenen ein und bieten „Aufdecken“ + „Im Modell prüfen“ mit Hinweis-Fokus, dynamische Badewannen-Szene, intuitive `h`-Regler-Richtung mit `aria-valuetext`, `F − |C|`-Formatierung, erweitertes `x₀`-Maximum, Canvas-Label-Clipping, WCAG-Kontraste ≥ 4,5:1, weiche Schatten, mobile `#modus`-Position). Offen: Prüfung auf echtem iPad/iPhone.
