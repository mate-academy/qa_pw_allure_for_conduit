import { expect, testStep } from '../../common/helpers/pw';

export class ProfilePage {
  constructor(page, userId = 0) {
    this.page = page;
    this.userId = userId;
    this.userInfo = page.locator('.user-info');
    this.usernameHeader = this.userInfo.getByRole('heading', { level: 4 });
    this.profileImage = page.getByAltText(`User's profile image`);
  }

  async step(title, stepToRun) {
    return await testStep(title, stepToRun, this.userId);
  }

  async reloadUntil(assertion) {
    // Profile page can be cached by the server (ISR),
    // so fresh data can appear only after a few reloads
    await expect(async () => {
      await this.page.reload();
      await assertion();
    }).toPass({ timeout: 30000 });
  }

  async assertPageIsOpened(username) {
    await this.step(`Assert '${username}' profile page is opened`, async () => {
      await expect(this.page).toHaveURL(`/profile/${username}`);
    });
  }

  async assertUsernameIsVisible(username) {
    await this.step(`Assert the profile has correct username`, async () => {
      await expect(this.usernameHeader).toHaveText(username);
    });
  }

  async assertProfileImageHasUrl(url) {
    await this.step(`Assert the profile picture has correct URL`, async () => {
      await this.reloadUntil(async () => {
        await expect(this.profileImage).toHaveAttribute('src', url, {
          timeout: 2000,
        });
      });
    });
  }

  async assertShortBioIsVisible(bio) {
    await this.step(`Assert the profile has correct short bio`, async () => {
      await this.reloadUntil(async () => {
        await expect(this.userInfo.getByText(bio)).toBeVisible({
          timeout: 2000,
        });
      });
    });
  }
}
