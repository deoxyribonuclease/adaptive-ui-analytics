const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'src', 'data', 'exercises.json');
let data = JSON.parse(fs.readFileSync(file, 'utf8'));

const cache = {
  "bench-press": "vcBig73ojpE",
  "push-ups": "IODxDxX7oi4",
  "incline-press": "8iPZqay_29k",
  "cable-flys": "Iwe6AmxVf7o",
  "squats": "gcNh17Ckjgg",
  "leg-press": "IZxyjW7OSvc",
  "lunges": "QOVaHwm-Q6U",
  "leg-extensions": "YyvSfVjQeL0",
  "leg-curls": "F488k67BTNo",
  "calf-raises": "-M4-G8p8fmc",
  "adductor-machine": "F-X_x_NqW9E",
  "abductor-machine": "wyhqC_dGk4s",
  "deadlift": "ytGaGIn3SjE",
  "pull-ups": "eGo4IY-QGiU",
  "lat-pulldown": "CAwf7n6Luuc",
  "barbell-row": "FWJR5Ve8bvQ",
  "hyperextensions": "ph3pddpKzzw",
  "overhead-press": "QAQ64B6x21E",
  "lateral-raises": "3VcKaXpzqRo",
  "face-pulls": "V8dZ3pcWcG4",
  "bicep-curls": "ykJmrZ5v0Oo",
  "hammer-curls": "zC3nLlEvin4",
  "tricep-extensions": "nRiJVZDpdL0",
  "skull-crushers": "d_KZxkY_0cM",
  "wrist-curls": "4e-X3aQO2_A",
  "crunches": "Xyd_fa5zoEU",
  "planks": "ASdvN_XEl_c",
  "russian-twists": "wkD8rjkodUI",
  "leg-raises": "l4kQd9eFSBc",
  "neck-curls": "Zns09Xy03B0"
};

data.exercises = data.exercises.map(ex => {
  if (cache[ex.id]) {
    ex.videoUrl = 'https://www.youtube.com/watch?v=' + cache[ex.id];
  }
  return ex;
});

fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
console.log('Updated with actual mapped fitness videos!');
