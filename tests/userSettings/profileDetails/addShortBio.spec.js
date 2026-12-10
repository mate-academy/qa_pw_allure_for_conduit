import { faker } from '@faker-js/faker';
import { test } from '../../_fixtures/fixtures';
import { signUpUser } from '../../../src/ui/actions/auth/signUpUser';

test.beforeEach(async ({ page, user }) => {
  await signUpUser(page, user);
});

test('Add short bio from settings', async ({
  user,
  settingsPage,
  profilePage,
}) => {
  const shortBio = faker.lorem.sentence();

  await settingsPage.open();
  await settingsPage.assertEmailFieldHasValue(user.email);
  await settingsPage.fillShortBioField(shortBio);
  await settingsPage.clickUpdateSettingsButton();

  await profilePage.assertPageIsOpened(user.username);
  await profilePage.assertShortBioIsVisible(shortBio);
});
