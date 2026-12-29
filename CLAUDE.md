# Rampe Süd – Arbeitsregeln

Browserspiel auf Deutsch, mobil zuerst (Hochformat, 390 px), muss auch am PC laufen.
Zuerst `docs/PROJEKT.md` lesen: Stand, Technik, Entscheidungen, offene Punkte.

## Aufbau
- `index.html`: das ganze Spiel in einer Datei. Skript 1 ist die Spiellogik (`Sim`, ohne Grafik), Skript 2 die Grafik (Three.js), Skript 3 die Bedienung.
- `tests/smoke.js`: Browsertest für Handy und Desktop plus Simulation über 6 Spieltage.

## Ablauf je Version
1. Änderung in `index.html`, `VERSION` in Skript 3 erhöhen (1.5, 1.6 …, kleine Fixes 1.5.1).
2. Testen: einmalig `npm install`, dann `npm test`. Playwright mit Chromium muss vorhanden sein. Dauer etwa anderthalb Minuten, Bilder liegen danach in `tests/out/`.
3. `docs/PROJEKT.md` aktualisieren.
4. Hochladen und prüfen, ob die Live-Adresse die neue `VERSION` ausliefert.

## Regeln
- Nie mit bekanntem Fehler hochladen. Offen sagen, was nicht getestet ist.
- Spielstände erhalten: Ändert sich der Aufbau von `S`, `S.v` erhöhen und `Sim.migrate` erweitern.
- Das Repository ist öffentlich: keine Zugangsdaten, kein Name des Betreibers in Code, Kommentaren, Commits, Doku oder Testdaten.
