import { test } from '../../_fixtures/fixtures';
import { generateNewUserData } from '../../../src/common/testData/generateNewUserData';
import { signUpUser } from '../../../src/ui/actions/auth/signUpUser';

test.beforeEach(async ({ page, user }) => {
  await signUpUser(page, user);
});

test('Update username from settings', async ({
  user,
  settingsPage,
  profilePage,
  logger,
}) => {
  const newUsername = generateNewUserData(logger).username;

  await settingsPage.open();
  await settingsPage.assertEmailFieldHasValue(user.email);
  await settingsPage.fillUsernameField(newUsername);
  await settingsPage.clickUpdateSettingsButton();

  await profilePage.assertPageIsOpened(newUsername);
  await profilePage.assertUsernameIsVisible(newUsername);
});
