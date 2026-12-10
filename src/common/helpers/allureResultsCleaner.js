import fs from 'fs';
import os from 'os';
import path from 'path';

const ALLURE_RESULTS_DIR = path.join(process.cwd(), 'allure-results');
const WAIT_TIMEOUT_MS = 30000;
const WAIT_INTERVAL_MS = 50;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Cleans `allure-results` exactly once per test run, even with many workers.
// The first worker that creates the lock folder cleans the results,
// all other workers wait until the cleanup is done.
export async function cleanAllureResultsOnce(runId, logger) {
  const lockDir = path.join(os.tmpdir(), `allure-results-cleanup-${runId}`);
  const doneFile = path.join(lockDir, 'done');

  try {
    // mkdirSync is atomic: only one worker can create the folder
    fs.mkdirSync(lockDir);
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }

    const waitStart = Date.now();

    while (!fs.existsSync(doneFile)) {
      if (Date.now() - waitStart > WAIT_TIMEOUT_MS) {
        throw new Error('Timed out waiting for allure-results cleanup');
      }

      await sleep(WAIT_INTERVAL_MS);
    }

    return;
  }

  fs.rmSync(ALLURE_RESULTS_DIR, { recursive: true, force: true });
  fs.writeFileSync(doneFile, '');
  logger.info(`Deleted folder: ${ALLURE_RESULTS_DIR}`);
}
