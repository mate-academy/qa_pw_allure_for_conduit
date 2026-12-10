import { test } from '../../_fixtures/fixtures';
import { generateNewUserData } from '../../../src/common/testData/generateNewUserData';
import { signUpUser } from '../../../src/ui/actions/auth/signUpUser';
import { SettingsPage } from '../../../src/ui/pages/SettingsPage';
import { ProfilePage } from '../../../src/ui/pages/ProfilePage';
import { SignInPage } from '../../../src/ui/pages/auth/SignInPage';
import { HomePage } from '../../../src/ui/pages/HomePage';

test.use({ contextsNumber: 2 });

test.beforeEach(async ({ pages, user }) => {
  await signUpUser(pages[0], user, 1);
});

test('Update password from settings', async ({ pages, user, logger }) => {
  const newPassword = generateNewUserData(logger).password;
  const settingsPage = new SettingsPage(pages[0], 1);
  const profilePage = new ProfilePage(pages[0], 1);
  const signInPage = new SignInPage(pages[1], 2);
  const homePage = new HomePage(pages[1], 2);

  await settingsPage.open();
  await settingsPage.assertEmailFieldHasValue(user.email);
  await settingsPage.fillNewPasswordField(newPassword);
  await settingsPage.clickUpdateSettingsButton();
  await profilePage.assertPageIsOpened(user.username);

  await signInPage.open();
  await signInPage.fillEmailField(user.email);
  await signInPage.fillPasswordField(newPassword);
  await signInPage.clickSignInButton();
  await homePage.assertYourFeedTabIsVisible();
});
