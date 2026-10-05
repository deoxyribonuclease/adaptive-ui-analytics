import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/utils/adaptabilityEngine.js';

const UNCAL = { isCalibrated: false };
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('smoothPath: менше 3 точок повертається без змін', () => {
  assert.deepEqual(E.smoothPath([{ x: 0, y: 0 }]), [{ x: 0, y: 0 }]);
  assert.deepEqual(E.smoothPath(null), []);
});
test('smoothPath: ковзне середнє за трьома точками', () => {
  const r = E.smoothPath([{ x: 0, y: 0 }, { x: 3, y: 3 }, { x: 6, y: 0 }]);
  assert.deepEqual(r[1], { x: 3, y: 1 });
  assert.equal(r.length, 3);
});
test('normalizeMetric: HT без калібрування нормується на 35 000 мс і обмежується 1', () => {
  near(E.normalizeMetric(17500, UNCAL, 'hesitation'), 0.5);
  near(E.normalizeMetric(400000, UNCAL, 'hesitation'), 1);
  near(E.normalizeMetric(-5, UNCAL, 'hesitation'), 0);
});
test('normalizeMetric: HT після калібрування нормується на 10 × Base_HT', () => {
  near(E.normalizeMetric(10000, { isCalibrated: true, avgHesitation: 2000 }, 'hesitation'), 0.5);
});
test('normalizeMetric: PE відносно базового рівня', () => {
  near(E.normalizeMetric(0.35, UNCAL, 'efficiency'), 0.5);
  near(E.normalizeMetric(0.9, UNCAL, 'efficiency'), 1);
  near(E.normalizeMetric(0.4, { isCalibrated: true, avgPathEfficiency: 0.8 }, 'efficiency'), 0.5);
  assert.equal(E.normalizeMetric(7, UNCAL, 'other'), 7);
});
test('calculateCognitiveLoad: CL = 0,7·normHT + 0,3·ERR в межах [0; 1]', () => {
  near(E.calculateCognitiveLoad(0, 0, UNCAL), 0);
  near(E.calculateCognitiveLoad(35000, 1, UNCAL), 1);
  near(E.calculateCognitiveLoad(17500, 0.5, UNCAL), 0.5);
  near(E.calculateCognitiveLoad(0, 2, UNCAL), 0.3);
});
test('calculateEffectiveness: Eff = 1 − ERR з обмеженням', () => {
  near(E.calculateEffectiveness(0.25), 0.75);
  near(E.calculateEffectiveness(3), 0);
  near(E.calculateEffectiveness(-1), 1);
});
test('calculateEfficiency: межові значення', () => {
  near(E.calculateEfficiency(1, 0, UNCAL), 1);
  near(E.calculateEfficiency(0.2, 40000, UNCAL), (0.2 / 0.7) * 0.7);
});
test('calculateSatisfaction: обмеження [0; 1]', () => {
  near(E.calculateSatisfaction(1.4), 1);
  near(E.calculateSatisfaction(undefined), 0);
  near(E.calculateSatisfaction(0.6), 0.6);
});
test('calculateReward: R = max(0; 0,6·PE + 0,4·(1 − CL) − 0,05), діапазон [0; 0,95]', () => {
  near(E.calculateReward(1, 0), 0.95);
  near(E.calculateReward(0, 1), 0);
  near(E.calculateReward(0.5, 0.5), 0.45);
});
test('simulateNextState і calculateNextPredictedSuccess: експоненційне згладжування', () => {
  near(E.simulateNextState(0.5, 0, 1), 0.8 * 0.5 + 0.2 * 1.1);
  near(E.simulateNextState(undefined, 0, 0), 0.4);
  near(E.calculateNextPredictedSuccess(0.5, 1), 0.55);
  near(E.calculateNextPredictedSuccess(0, 0), 0);
  near(E.calculateNextPredictedSuccess(undefined, 2), 0.55);
});
test('smoothMetric: S = 0,1 і перше значення без згладжування', () => {
  near(E.smoothMetric(0, 1), 0.1);
  assert.equal(E.smoothMetric(undefined, 0.7), 0.7);
  assert.equal(E.smoothMetric(NaN, 0.3), 0.3);
});
test('calculateUXScore: ваги 40/30/30, округлення й обмеження [0; 100]', () => {
  assert.equal(E.calculateUXScore(1, 1, 1), 100);
  assert.equal(E.calculateUXScore(0, 0, 0), 0);
  assert.equal(E.calculateUXScore(0.5, 0.5, 0.5), 50);
  assert.equal(E.calculateUXScore(2, 2, 2), 100);
});
test('Тест-кейс 1 табл. 3.5: максимальне навантаження дає CL = 1, Eff = 0, UX = 30', () => {
  const cl = E.calculateCognitiveLoad(36000, 1, UNCAL);
  const eff = E.calculateEffectiveness(1);
  const effic = E.calculateEfficiency(0.2, 36000, UNCAL);
  near(cl, 1); near(eff, 0);
  assert.equal(E.calculateUXScore(eff, effic, 0.8), 30);
});
test('Тест-кейс 2 табл. 3.5: ідеальна робота дає CL = 0, Eff = 1, UX = 100', () => {
  near(E.calculateCognitiveLoad(0, 0, UNCAL), 0);
  assert.equal(E.calculateUXScore(E.calculateEffectiveness(0), E.calculateEfficiency(1, 0, UNCAL), 1), 100);
});
test('calculateFocusHierarchy: три рівні прозорості', () => {
  assert.deepEqual(E.calculateFocusHierarchy(0.7, 'stable'), { primary: 1, secondary: 0.25, tertiary: 0.1 });
  assert.deepEqual(E.calculateFocusHierarchy(0.5, 'stable'), { primary: 1, secondary: 0.6, tertiary: 0.4 });
  assert.deepEqual(E.calculateFocusHierarchy(0.1, 'confused'), { primary: 1, secondary: 0.6, tertiary: 0.4 });
  assert.deepEqual(E.calculateFocusHierarchy(0.1, 'stable'), { primary: 1, secondary: 1, tertiary: 1 });
});
test('calculateElasticity: 1,1 при ERR > 0,5 або PE < 0,5', () => {
  assert.equal(E.calculateElasticity(0.6, 0.9), 1.1);
  assert.equal(E.calculateElasticity(0.1, 0.4), 1.1);
  assert.equal(E.calculateElasticity(0.5, 0.5), 1.0);
});
test('detectPatterns: підказки за порогами HT і мертвих кліків', () => {
  assert.deepEqual(E.detectPatterns({ hesitationTime: 9000 }, {}, { selectedMuscles: [] }), ['Потрібна допомога?']);
  assert.deepEqual(E.detectPatterns({ hesitationTime: 16000 }, {}, { selectedMuscles: ['a'], currentExercise: {} }), ['Чи готові почати?']);
  const log = Array.from({ length: 8 }, () => ({ type: 'dead_click' }));
  assert.deepEqual(E.detectPatterns({ interactionLog: log }, {}, { selectedMuscles: ['a'] }), ['Труднощі з кліками?']);
  assert.deepEqual(E.detectPatterns({ hesitationTime: 99999 }, {}, { isTimerActive: true }), []);
  assert.deepEqual(E.detectPatterns(null, null, null), []);
});
test('calculatePathEfficiency: пряма траєкторія, мікрорухи, петля', () => {
  const line = Array.from({ length: 10 }, (_, i) => ({ x: i * 20, y: 0 }));
  near(E.calculatePathEfficiency(line), 1);
  assert.equal(E.calculatePathEfficiency([{ x: 0, y: 0 }]), 1);
  const jitter = Array.from({ length: 10 }, (_, i) => ({ x: i % 2 ? 3 : 0, y: 0 }));
  assert.equal(E.calculatePathEfficiency(jitter), 1);
  const loop = [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 40 }, { x: 0, y: 40 }, { x: 0, y: 2 }, { x: 1, y: 1 }];
  assert.equal(E.calculatePathEfficiency(loop), 0.2);
  const zig = [{ x: 0, y: 0 }, { x: 50, y: 50 }, { x: 100, y: 0 }, { x: 150, y: 50 }, { x: 200, y: 0 }, { x: 250, y: 50 }];
  const pe = E.calculatePathEfficiency(zig);
  assert.ok(pe > 0 && pe < 1);
});
test('recommendUIMode: «Підтримка» при прогнозі < 0,45, зокрема при 0', () => {
  const M = { ASSISTED: 'ПІДТРИМКА', STANDARD: 'СТАНДАРТ' };
  assert.equal(E.recommendUIMode(0.3, M), 'ПІДТРИМКА');
  assert.equal(E.recommendUIMode(0, M), 'ПІДТРИМКА');
  assert.equal(E.recommendUIMode(0.7, M), 'СТАНДАРТ');
  assert.equal(E.recommendUIMode(undefined, M), 'СТАНДАРТ');
});
