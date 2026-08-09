import { defineConfig } from '#q-app'

export default defineConfig((ctx) => {
	return {
		css: ['app.scss', 'theme.scss'],
		extras: ['roboto-font', 'material-icons'],
		framework: {
			config: {
				dark: true
			},
			plugins: ['Dark', 'Notify', 'Dialog']
		},
		devServer: {
			port: 5173,
			open: false
		}
	}
})
