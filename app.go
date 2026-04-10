package main

import (
	"context"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// Wails 绑定方法

func (a *App) GetAllTools() []Tool {
	return GetAllTools()
}

func (a *App) AddTool(tool Tool) error {
	return AddTool(tool)
}

func (a *App) UpdateTool(tool Tool) error {
	return UpdateTool(tool)
}

func (a *App) DeleteTool(id string) error {
	return DeleteTool(id)
}

func (a *App) LaunchTool(id string) error {
	return LaunchTool(id)
}

func (a *App) SearchTools(query string) []Tool {
	return SearchTools(query)
}

func (a *App) GetSettings() Settings {
	return GetSettings()
}

func (a *App) UpdateSettings(settings Settings) error {
	return UpdateSettings(settings)
}
