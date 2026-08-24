# M.I.U. Website

## Lokal starten

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
pnpm preview
```

Der statische Build liegt anschließend in `dist/`. Alle Asset-Pfade sind relativ und funktionieren auch unter einem GitHub-Pages-Unterpfad.

## Deployment

Für GitHub Pages das Repository in GitHub öffnen, unter **Settings → Pages** GitHub Actions aktivieren und den Inhalt von `dist/` veröffentlichen. Die Vite-Konfiguration verwendet `base: './'`; dadurch ist kein fester Repository-Name im Code nötig.

## Neuen Case hinzufügen

1. Assets unter `public/assets/cases/<case-id>/` ablegen.
2. In `src/data/cases.ts` einen neuen Eintrag mit `id`, `caseNumber`, `title`, `topic`, `status`, `coverAsset`, `perspectiveAsset`, `openAsset`, `previewAsset`, `contentType`, `contentPath` und optional `pageCount` ergänzen.
3. Bei einem PDF-Case die Seiten als `page-01.jpg`, `page-02.jpg` usw. unter dem konfigurierten `contentPath` ablegen.
4. `pnpm build` ausführen.
