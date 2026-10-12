import * as E from '../src/utils/adaptabilityEngine.js';
import os from 'node:os';

const baseline = { isCalibrated: true, avgHesitation: 2000, avgPathEfficiency: 0.8 };
const points = Array.from({ length: 100 }, (_, i) => ({ x: i * 7 + (i % 3), y: 200 + 40 * Math.sin(i / 8) }));
const log = Array.from({ length: 15 }, (_, i) => ({ type: i % 2 ? 'dead_click' : 'click' }));
let sink = 0;
const tick = (k) => {
  const pe = E.calculatePathEfficiency(points);
  const ht = 1500 + (k % 50) * 20, err = 0.2;
  const cl = E.calculateCognitiveLoad(ht, err, baseline);
  const r = E.calculateReward(pe, cl);
  const s1 = E.simulateNextState(0.8, 0, r);
  const ps = E.calculateNextPredictedSuccess(s1, r);
  const ux = E.calculateUXScore(E.calculateEffectiveness(err), E.calculateEfficiency(pe, ht, baseline), E.calculateSatisfaction(ps));
  const h = E.calculateFocusHierarchy(cl, ux < 60 ? 'confused' : 'stable');
  const el = E.calculateElasticity(err, pe);
  const p = E.detectPatterns({ hesitationTime: ht, interactionLog: log }, {}, { selectedMuscles: ['a'] });
  sink += E.smoothMetric(h.secondary, 1) + E.smoothMetric(el, 1) + p.length + ux;
};
const RUNS = 5, N = 10000;
for (let k = 0; k < 2000; k++) tick(k);
const per = [];
for (let r = 0; r < RUNS; r++) {
  const t0 = process.hrtime.bigint();
  for (let k = 0; k < N; k++) tick(k);
  per.push(Number(process.hrtime.bigint() - t0) / 1e3 / N);
}
const mean = per.reduce((a, b) => a + b) / RUNS;
const sd = Math.sqrt(per.reduce((a, b) => a + (b - mean) ** 2, 0) / (RUNS - 1));
console.log(JSON.stringify({ cpu: os.cpus()[0].model, cores: os.cpus().length, node: process.version, platform: `${os.type()} ${os.release()}`,
  runs: RUNS, ticksPerRun: N, perRunUs: per.map(v => +v.toFixed(3)), meanUs: +mean.toFixed(3), sdUs: +sd.toFixed(3), sink: sink > 0 }));
