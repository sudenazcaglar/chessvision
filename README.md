# ChessVision Line Player

Modern React arayuzu ile `qgd-turn8-compressed.txt` icindeki satranc line'larini sirayla oynatir.

## Kurulum

1. Python sanal ortamini hazirlayin:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

2. Node paketlerini kurun:

```bash
npm install
```

3. Gelistirme sunucusunu baslatin:

```bash
npm run dev
```

4. Tarayicida verilen yerel adresi acin. Varsayilan Vite portu `http://localhost:3000` olur.

## Build

```bash
npm run build
npm run preview
```

## Ozellikler

- `qgd-turn8-compressed.txt` dosyasini yukler ve her satiri ayri bir line olarak parse eder.
- SAN hamlelerini `chess.js` ile dogrular.
- Bos veya hatali satirlari atlayip uygulamayi ayakta tutar.
- Otomatik line gecisi, hiz slider'i ve playback kontrolleri sunar.
- Aktif line, toplam line, aktif hamle ve move list bilgisini ekranda gosterir.

## Dosya Yapisi

```text
.
|-- public/
|   `-- qgd-turn8-compressed.txt
|-- src/
|   |-- components/
|   |   |-- BoardPanel.jsx
|   |   |-- Controls.jsx
|   |   `-- InfoPanel.jsx
|   |-- hooks/
|   |   `-- useLinePlayback.js
|   |-- lib/
|   |   `-- chessData.js
|   |-- App.jsx
|   |-- main.jsx
|   `-- styles.css
|-- index.html
|-- package.json
`-- vite.config.js
```
