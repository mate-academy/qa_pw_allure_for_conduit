import { faker } from '@faker-js/faker';
import { test } from '../../_fixtures/fixtures';
import { signUpUser } from '../../../src/ui/actions/auth/signUpUser';

test.beforeEach(async ({ page, user }) => {
  await signUpUser(page, user);
});

test('Add profile picture URL from settings', async ({
  user,
  settingsPage,
  profilePage,
}) => {
  const pictureUrl = faker.image.avatar();

  await settingsPage.open();
  await settingsPage.assertEmailFieldHasValue(user.email);
  await settingsPage.fillProfilePictureUrlField(pictureUrl);
  await settingsPage.clickUpdateSettingsButton();

  await profilePage.assertPageIsOpened(user.username);
  await profilePage.assertProfileImageHasUrl(pictureUrl);
});
