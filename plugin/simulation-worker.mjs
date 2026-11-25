import { parentPort, workerData } from 'node:worker_threads';
import { executeSimulation } from './engine-adapter.mjs';
import { version } from '@lila-modeler/engine';

const cancelled = new Int32Array(workerData.cancel);
let lastProgress = 0;
try {
  parentPort.postMessage({ type: 'engine', version });
  const output = await executeSimulation(workerData.input, {
    signal: { get aborted() { return Atomics.load(cancelled, 0) !== 0; } },
    onProgress(progress) {
      const now = Date.now();
      if (now - lastProgress >= 80 || progress.fraction === 1) {
        lastProgress = now;
        parentPort.postMessage({ type: 'progress', progress });
      }
    }
  });
  parentPort.postMessage({ type: 'result', ...output });
} catch (error) {
  parentPort.postMessage({ type: 'error', message: error.message, issues: error.issues || [] });
}
