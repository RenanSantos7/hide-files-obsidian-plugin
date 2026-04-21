import { Notice, Plugin, TFile } from 'obsidian';
import { HidePluginSettings, DEFAULT_SETTINGS, HidePluginSettingTab } from './settings';

export default class HidePlugin extends Plugin {
	settings!: HidePluginSettings;
	styleTag!: HTMLStyleElement;

	async onload() {
		await this.loadSettings();

		// Cria a tag de estilo para injetar CSS dinâmico
		this.styleTag = document.createElement('style');
		this.styleTag.id = 'hide-files-styles';
		document.head.appendChild(this.styleTag);

		this.addSettingTab(new HidePluginSettingTab(this.app, this));

		this.addRibbonIcon('eye-off', 'Alternar Ocultar Notas', () => {
			this.toggleHiding();
		});
		
		this.addCommand({
			id: 'hide-notes-toggle',
			name: 'Alternar ocultar notas',
			callback: () => {
				this.toggleHiding();
			}
		});

		// Monitora mudanças no cache de metadados para atualizar a lista de arquivos ocultos
		this.registerEvent(
			this.app.metadataCache.on('changed', (file) => {
				if (file instanceof TFile && this.settings.hidingEnabled) {
					this.refreshHiding();
				}
			})
		);

		// Atualiza ao carregar o layout
		this.app.workspace.onLayoutReady(() => {
			this.refreshHiding();
		});
	}

	onunload(): void {
		// Remove os estilos e revela tudo ao desativar o plugin
		if (this.styleTag) {
			this.styleTag.remove();
		}
		new Notice('Plugin Hide Files desativado: Todas as notas reveladas');
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	async toggleHiding() {
		this.settings.hidingEnabled = !this.settings.hidingEnabled;
		await this.saveSettings();
		this.refreshHiding();
		
		const status = this.settings.hidingEnabled ? 'ocultas' : 'visíveis';
		new Notice(`Notas com "${this.settings.propToWatch}: true" agora estão ${status}.`);
	}

	refreshHiding() {
		if (!this.settings.hidingEnabled) {
			this.styleTag.innerHTML = '';
			return;
		}

		const filesToHide: string[] = [];
		const propertyName = this.settings.propToWatch;

		const files = this.app.vault.getMarkdownFiles();
		for (const file of files) {
			const cache = this.app.metadataCache.getFileCache(file);
			// Verifica se a propriedade existe no frontmatter e é exatamente true
			if (cache?.frontmatter && cache.frontmatter[propertyName] === true) {
				filesToHide.push(file.path);
			}
		}

		this.applyStyles(filesToHide);
	}

	applyStyles(filePaths: string[]) {
		let css = '';
		for (const path of filePaths) {
			// Escapa o caminho para uso seguro no seletor CSS [data-path]
			const escapedPath = path.replace(/"/g, '\\"');
			css += `div.nav-file[data-path="${escapedPath}"] { display: none !important; }\n`;
		}
		this.styleTag.innerHTML = css;
	}
}
