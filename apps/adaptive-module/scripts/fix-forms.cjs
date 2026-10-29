const fs = require('fs');
const path = require('path');

const fixClasses = (filePath) => {
  let content = fs.readFileSync(filePath, 'utf8');

  if (filePath.includes('AdaptiveWorkoutForm')) {
    content = content.replace(/className={`w-full max-w-xl mx-auto bg-white dark:bg-\[var\(--color-card\)\] border-2 border-slate-300 dark:border-\[var\(--color-border\)\] rounded-\[36px\] p-8/, 'className={`w-full h-full bg-white dark:bg-[var(--color-card)] border-2 border-slate-300 dark:border-[var(--color-border)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8');
  }

  if (filePath.includes('MuscleMap')) {
    content = content.replace(/className={`bg-white dark:bg-\[var\(--color-card\)\] rounded-\[36px\] p-8 border-2 border-slate-300 dark:border-\[var\(--color-border\)\] transition-all duration-500 flex flex-col items-center h-full shadow-card/, 'className={`w-full h-full bg-white dark:bg-[var(--color-card)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8 border-2 border-slate-300 dark:border-[var(--color-border)] transition-all duration-500 flex flex-col items-center shadow-card');
  }

  if (filePath.includes('RoutineBuilder')) {
    content = content.replace(/className={`bg-white dark:bg-\[var\(--color-card\)\] rounded-\[36px\] p-8 border-2 border-slate-300 dark:border-\[var\(--color-border\)\] shadow-card relative overflow-hidden h-full flex flex-col transition-all/, 'className={`w-full h-full bg-white dark:bg-[var(--color-card)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8 border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card relative overflow-hidden flex flex-col transition-all');
  }

  if (filePath.includes('WorkoutHistory')) {
    content = content.replace(/className={`bg-white dark:bg-\[var\(--color-card\)\] rounded-\[36px\] p-8 border-2 border-slate-300 dark:border-\[var\(--color-border\)\] shadow-card relative overflow-hidden flex flex-col transition-all/, 'className={`w-full h-full bg-white dark:bg-[var(--color-card)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8 border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card relative overflow-hidden flex flex-col transition-all');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${filePath}`);
}

const files = [
  path.join(__dirname, '..', 'src', 'components', 'AdaptiveWorkoutForm.jsx'),
  path.join(__dirname, '..', 'src', 'components', 'MuscleMap.jsx'),
  path.join(__dirname, '..', 'src', 'components', 'RoutineBuilder.jsx'),
  path.join(__dirname, '..', 'src', 'components', 'WorkoutHistory.jsx')
];

files.forEach(fixClasses);
