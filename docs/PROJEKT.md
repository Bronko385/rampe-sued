# Projektstand Rampe Süd

## Stand
- Version 1.4, am 2026-12-29 unverändert aus dem bisherigen Claude-Artifact übernommen.
- Live-Adresse (GitHub Pages): https://bronko385.github.io/rampe-sued/, aktiv sobald GitHub Pages in den Repository-Einstellungen auf `main` eingeschaltet ist.

## Spiel
Isometrisches Aufbauspiel um ein Lager am Kanal: Aufträge und Großverträge annehmen, Regale stellen, Stapler und eigene Lkw kaufen, Autobahn, Gleis und Kai anschließen, zweiten Standort am Flughafen eröffnen. Modi: Gemütlich und Standard.

## Technik
- Eine Datei, kein Build. Three.js 0.160.0 kommt von jsDelivr, die Schriften von Google Fonts.
- Spielstand im Browser unter `localStorage`, Schlüssel `rampe-sued-1`, Format `S.v = 4`. Umzug auf ein anderes Gerät über „Spielstand mitnehmen“ und „Spielstand einfügen“.
- Die Sicherung im Konto (`window.claude`) gibt es nur im Claude-Artifact. Auf der Webseite entfällt sie ohne Fehlermeldung.

## Entscheidungen
- 2026-12-29: Dieses Repository ist ab jetzt die Quelle des Spiels, Start mit Version 1.4.

## Offene Punkte
- Offline-Betrieb: Der Code meldet `sw.js` nur an, wenn ein Manifest verlinkt ist. Beide Dateien fehlen noch.
- Spielstände aus dem Artifact erscheinen nicht von selbst auf der Webseite, sie müssen als Text übertragen werden.
