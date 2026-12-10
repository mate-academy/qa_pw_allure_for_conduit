import fs from 'fs';
import path from 'path';
import { test as base, BrowserContext, Page } from '@playwright/test';
import { Logger } from '../../src/common/logger/Logger';
import { generateNewUserData } from '../../src/common/testData/generateNewUserData';
import * as allure from 'allure-js-commons';
import { parseTestTreeHierarchy } from '../../src/common/helpers/allureHelpers';
import { User } from './fixtureTypes';

export const test = base.extend<
  {
    usersNumber: number;
    contextsNumber: number;
    pages: Page[];
    user: User;
    users: User[];
    infoTestLog: string;
    addAllureTestHierarchy: string;
  },
  {
    logger: Logger;
    cleanAllureResults: string;
  }
>({
  usersNumber: [1, { option: true }],
  contextsNumber: [1, { option: true }],
  pages: async ({ browser, contextsNumber }, use) => {
    const contexts: BrowserContext[] = [];
    const pages: Page[] = [];

    for (let i = 0; i < contextsNumber; i++) {
      const context = await browser.newContext();

      contexts.push(context);
      pages.push(await context.newPage());
    }

    await use(pages);

    for (const context of contexts) {
      await context.close();
    }
  },
  user: async ({ logger }, use) => {
    const user = generateNewUserData(logger);

    await use(user);
  },
  users: async ({ logger, usersNumber }, use) => {
    const users: User[] = [];

    for (let i = 0; i < usersNumber; i++) {
      users.push(generateNewUserData(logger));
    }

    await use(users);
  },
  logger: [
    async ({}, use) => {
      const logger = new Logger('error');

      await use(logger);
    },
    { scope: 'worker' },
  ],
  cleanAllureResults: [
    async ({ logger }, use, workerInfo) => {
      // A new worker starts after every failed test, so only the first
      // worker cleans the folder to keep results of earlier tests
      if (workerInfo.workerIndex === 0) {
        const allureResultsDir = path.join(process.cwd(), 'allure-results');

        fs.rmSync(allureResultsDir, { recursive: true, force: true });
        logger.info(`Deleted folder: ${allureResultsDir}`);
      }

      await use('cleanAllureResults');
    },
    { scope: 'worker', auto: true },
  ],
  infoTestLog: [
    async ({ logger }, use, testInfo) => {
      const filePath = testInfo.file.replaceAll('\\', '/');
      const indexOfTestSubfolderStart = filePath.indexOf('/tests') + 7;
      const fileName = filePath.substring(indexOfTestSubfolderStart);

      logger.info(`Test started: ${fileName}`);

      await use('infoTestLog');

      logger.info(`Test completed: ${fileName}`);
    },
    { scope: 'test', auto: true },
  ],
  addAllureTestHierarchy: [
    async ({ logger }, use, testInfo) => {
      const fileName = testInfo.file;

      const [parentSuite, suite, subSuite] = parseTestTreeHierarchy(
        fileName,
        logger,
      );

      await allure.parentSuite(parentSuite);
      await allure.suite(suite);
      if (subSuite) {
        await allure.subSuite(subSuite);
      }

      await use('addAllureTestHierarhy');
    },
    { scope: 'test', auto: true },
  ],
});
