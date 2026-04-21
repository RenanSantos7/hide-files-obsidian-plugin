import { App, PluginSettingTab, Setting } from 'obsidian';
import HidePlugin from './main';

export interface HidePluginSettings {
	propToWatch: string;
	hideOnQuickSwitch: string;
}

export const DEFAULT_SETTINGS: HidePluginSettings = {
	propToWatch: 'hide',
	hideOnQuickSwitch: 'false',
};

export class HidePluginSettingTab extends PluginSettingTab {
	plugin: HidePlugin;

	constructor(app: App, plugin: HidePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl)
			.setName('Hide on Quick Switch too')
			// .setDesc("It's a secret")
			.addText(text =>
				text
					.setValue(this.plugin.settings.hideOnQuickSwitch)
					.onChange(async value => {
						this.plugin.settings.hideOnQuickSwitch = value;
						await this.plugin.saveSettings();
					}),
			);
		
		new Setting(containerEl)
			.setName('Property to watch')
			// .setDesc("It's a secret")
			.addText(text =>
				text
					.setPlaceholder('hide')
					.setValue(this.plugin.settings.propToWatch)
					.onChange(async value => {
						this.plugin.settings.propToWatch = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
