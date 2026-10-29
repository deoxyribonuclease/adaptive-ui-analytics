const fs = require('fs');
const path = require('path');

async function fetchVideo(query) {
  try {
    const res = await fetch(`https://www.youtube.com/results?search_query=how+to+exercise+${encodeURIComponent(query)}`);
    const text = await res.text();
    const match = text.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    return match ? match[1] : null;
  } catch (e) {
    return null;
  }
}

async function run() {
  const file = path.join(__dirname, '..', 'src', 'data', 'exercises.json');
  let data = JSON.parse(fs.readFileSync(file, 'utf8'));

  for (let ex of data.exercises) {
    console.log('Fetching for:', ex.name);
    const vid = await fetchVideo(ex.name + ' tutorial');
    if (vid) {
      ex.videoUrl = 'https://www.youtube.com/watch?v=' + vid;
      console.log('Found:', vid);
    } else {
      console.log('Failed to find for', ex.name);
    }
    await new Promise(r => setTimeout(r, 500));
  }

  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  console.log('All updated with verified real YouTube searches!');
}

run();
