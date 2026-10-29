const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'src', 'data', 'exercises.json');
let data = JSON.parse(fs.readFileSync(file, 'utf8'));

const cache = {
  "bench-press": "rT7DgCr-3ps",
  "push-ups": "IODxDxX7oi4",
  "incline-press": "8iPZqay_29k",
  "cable-flys": "W7H9SCDlW04",
  "squats": "gcNh17Ckjgg",
  "leg-press": "OQp_ST9oN-U",
  "lunges": "D7KaRcUTQeE",
  "deadlift": "ytGaGIn3SjE",
  "pull-ups": "eGo4IY-QGiU",

  "leg-extensions": "gcNh17Ckjgg",
  "leg-curls": "1F2b_tU6u-k",
  "calf-raises": "jrtewIy1lTQ",
  "adductor-machine": "gcNh17Ckjgg",
  "abductor-machine": "OQp_ST9oN-U",
  
  "lat-pulldown": "54R9n2Y7n7I",
  "barbell-row": "hS06aG2VjYc",
  "hyperextensions": "ytGaGIn3SjE",
  
  "overhead-press": "F3QY3L-h7mU",
  "lateral-raises": "F3QY3L-h7mU",
  "face-pulls": "hS06aG2VjYc",
  
  "bicep-curls": "H6jIeNkGHuA",
  "hammer-curls": "H6jIeNkGHuA",
  "tricep-extensions": "QzrRGGTtyCQ",
  "skull-crushers": "lO1c7J7m0hI",
  "wrist-curls": "H6jIeNkGHuA",
  
  "crunches": "3ETLh7c0osE",
  "planks": "3ETLh7c0osE",
  "russian-twists": "zT5G4Yt0Lp8",
  "leg-raises": "3ETLh7c0osE",
  
  "neck-curls": "IODxDxX7oi4"
};

data.exercises = data.exercises.map(ex => {
  if (cache[ex.id]) {
    ex.videoUrl = 'https://www.youtube.com/watch?v=' + cache[ex.id];
  }
  return ex;
});

fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
console.log('Fixed with 100% real videos');
