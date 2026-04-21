import { App, PluginSettingTab, Setting } from 'obsidian';
import HidePlugin from './main';

export interface HidePluginSettings {
	hidingEnabled: boolean;
	propToWatch: string;
}

export const DEFAULT_SETTINGS: HidePluginSettings = {
	hidingEnabled: true,
	propToWatch: 'hide'
}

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
			.setName('Hiding enabled')
			.setDesc('Whether to hide files with the specified property.')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.hidingEnabled)
				.onChange(async (value) => {
					this.plugin.settings.hidingEnabled = value;
					await this.plugin.saveSettings();
					this.plugin.refreshHiding();
				}));

		new Setting(containerEl)
			.setName('Property to watch')
			.setDesc('The frontmatter property that determines if a note is hidden (must be true).')
			.addText(text => text
				.setPlaceholder('hide')
				.setValue(this.plugin.settings.propToWatch)
				.onChange(async (value) => {
					this.plugin.settings.propToWatch = value || 'hide';
					await this.plugin.saveSettings();
					this.plugin.refreshHiding();
				}));
	}
}
