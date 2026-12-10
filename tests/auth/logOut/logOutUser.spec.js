import { test } from '../../_fixtures/fixtures';
import { signUpUser } from '../../../src/ui/actions/auth/signUpUser';

test.beforeEach(async ({ page, user }) => {
  await signUpUser(page, user);
});

test('Log out user', async ({ user, settingsPage, homePage }) => {
  await settingsPage.open();
  await settingsPage.assertEmailFieldHasValue(user.email);
  await settingsPage.clickLogOutButton();

  await homePage.assertSignInLinkIsVisible();
  await homePage.assertYourFeedTabIsHidden();
});
