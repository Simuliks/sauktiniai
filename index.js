// Node.js 18+ / 20+
// index.js

const fs = require("fs");

const URL = "https://sauktiniai.karys.lt/list.php?region=5";
const OUTPUT = "sauktiniai_region_5.json";
const STEP = 100;

const HEADERS = {
  accept: "application/json, text/plain, */*",
  "accept-encoding": "identity",      
  "accept-language": "en-US,en;q=0.9",
  pragma: "no-cache",
  "cache-control": "no-cache",
  "range-unit": "items",               
  referer: "https://sauktiniai.karys.lt/",
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

async function fetchAll() {
  let all = [];
  let start = 0;
  let total = Infinity;

  while (start < total) {
    const end = start + STEP - 1;

    const res = await fetch(URL, {
      method: "GET",
      headers: {
        ...HEADERS,
        range: `${start}-${end}`,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status}\n${text}`);
    }

    const contentRange = res.headers.get("content-range");
    if (contentRange) {
      total = parseInt(contentRange.split("/")[1], 10);
    }

    const chunk = await res.json();
    if (!chunk.length) break;

    all.push(...chunk);
    start += STEP;

    console.log(`F ${all.length}/${total}`);
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(all, null, 2));
}

function searchLocal(term) {
  const data = JSON.parse(fs.readFileSync(OUTPUT, "utf8"));
  const q = term.toLowerCase();

  const results = data.filter(row =>
    Object.values(row).some(
      v => typeof v === "string" && v.toLowerCase().includes(q)
    )
  );

  console.table(results);
}

(async () => {
  const [, , cmd, arg] = process.argv;

  if (cmd === "fetch") {
    await fetchAll();
  } else if (cmd === "search" && arg) {
    searchLocal(arg);
  } else {
    console.log(`
Naudojimas:
  node index.js fetch
  node index.js search <text>
`);
  }
})();
