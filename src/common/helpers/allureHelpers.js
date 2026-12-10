import { camelCaseToPhrase, capitalize } from './stringHelpers';

export function parseTestTreeHierarchy(fileName, logger) {
  const testFolder = 'tests/';
  // Windows paths use '\', so normalize them to '/' first
  const normalizedFileName = fileName.replaceAll('\\', '/');

  const folders = normalizedFileName
    .substring(normalizedFileName.indexOf(testFolder) + testFolder.length)
    .split('/')
    .filter(part => !part.endsWith('.spec.js'));

  const attributes = folders.map(folder =>
    capitalize(camelCaseToPhrase(folder)),
  );

  logger.debug(`Parsed test hierarchy: ${JSON.stringify(attributes)}`);

  return attributes;
}
