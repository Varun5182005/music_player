const https = require('https');
const fs = require('fs');
const path = require('path');

const songs = [
  { term: "Aaya Sher Anirudh", file: "aaya-sher.jpg" },
  { term: "Bhimavaram Balma", file: "bhimavaram-balma.jpg" },
  { term: "Chikiri Chikiri Ram Charan", file: "chikiri-chikiri.jpg" },
  { term: "Endhayya Saami", file: "endhayya-saami.jpg" },
  { term: "Gira Gira Gingiraagirey", file: "gira-gira.jpg" },
  { term: "Irumudi Kattu", file: "irumudi-kattu.jpg" },
  { term: "Jajikaya Jajikaya", file: "jajikaya-jajikaya.jpg" },
  { term: "Rubaroo Dacoit", file: "rubaroo.jpg" },
  { term: "Sahana Sahana Raja Saab", file: "sahana-sahana.jpg" },
  { term: "Yetta Yetta Lenin", file: "yetta-yetta.jpg" },
  // Tamil Placeholders
  { term: "Naa Ready Leo", file: "naa-ready.jpg" },
  { term: "Hukum Jailer", file: "hukum.jpg" },
  // Hindi Placeholders
  { term: "Chaleya Jawan", file: "chaleya.jpg" },
  { term: "Tum Kya Mile", file: "tum-kya-mile.jpg" }
];

const downloadImage = (url, filepath) => {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode === 200) {
        res.pipe(fs.createWriteStream(filepath))
           .on('error', reject)
           .once('close', () => resolve(filepath));
      } else {
        res.resume();
        reject(new Error(`Request Failed With a Status Code: ${res.statusCode}`));
      }
    }).on('error', reject);
  });
};

const searchItunes = (term) => {
  return new Promise((resolve, reject) => {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=1`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.results[0]);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
};

async function main() {
  const coverDir = path.join(__dirname, 'public', 'songs', 'covers');
  if (!fs.existsSync(coverDir)) fs.mkdirSync(coverDir, { recursive: true });

  for (const song of songs) {
    console.log(`Searching for: ${song.term}`);
    try {
      const result = await searchItunes(song.term);
      if (result && result.artworkUrl100) {
        // Replace 100x100 with 600x600 for high quality
        const hqUrl = result.artworkUrl100.replace('100x100bb', '600x600bb');
        console.log(`Downloading cover for ${song.term}...`);
        await downloadImage(hqUrl, path.join(coverDir, song.file));
        console.log(`✅ Downloaded ${song.file}`);
      } else {
        console.log(`❌ No artwork found for ${song.term}`);
      }
    } catch (e) {
      console.error(`Error processing ${song.term}:`, e.message);
    }
  }
}

main();
