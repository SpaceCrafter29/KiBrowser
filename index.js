const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
const fs = require('fs');

chromium.use(stealth);

(async () => {
  console.log("🛠 Starte Rettungs-Versuch (ohne Warteschleife)...");

  const context = await chromium.launchPersistentContext('./user_data', {
    headless: false,
    args: ['--start-maximized']
  });

  const page = context.pages()[0] || await context.newPage();

  // Wir setzen das globale Timeout extrem hoch, damit er nicht abbricht
  page.setDefaultTimeout(0);

  try {
    console.log("🌐 Navigiere zum Kalender...");
    // Wir warten nur auf 'domcontentloaded', das geht viel schneller als 'networkidle'
    await page.goto('https://calendar.google.com', { waitUntil: 'domcontentloaded' });

    console.log("⏳ Pause für 10 Sekunden... (Logg dich ein, falls nötig!)");
    await page.waitForTimeout(10000);

    console.log("🔍 Lese den gesamten Text der Seite...");
    const textInhalt = await page.evaluate(() => document.body.innerText);

    // Wir filtern alles raus, was nach Uhrzeit aussieht
    const zeilen = textInhalt.split('\n');
    const termine = zeilen.filter(z => /\d{1,2}:\d{2}/.test(z));

    const finaleAusgabe = `GEFUNDENE DATEN:\n${termine.join('\n')}`;
    fs.writeFileSync('meine_termine.txt', finaleAusgabe);

    console.log("✅ ERFOLG! Schau in die 'meine_termine.txt'.");
    console.log(`Anzahl gefundener Zeilen: ${termine.length}`);

  } catch (err) {
    console.error("❌ Etwas lief schief:", err.message);
  }
})();