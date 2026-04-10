package main

import "time"

type Meta struct {
	Version     string `json:"version"`
	LastUpdated string `json:"last_updated"`
}

type Settings struct {
	ToolDir   string `json:"tool_dir"`
	WSLDistro string `json:"wsl_distro"`
	Theme     string `json:"theme"`
}

type Tool struct {
	ID       string   `json:"id"`
	Name     string   `json:"name"`
	Type     string   `json:"type"` // "exe" | "wsl_cli" | "web"
	Path     string   `json:"path,omitempty"`
	Command  string   `json:"command,omitempty"`
	URL      string   `json:"url,omitempty"`
	Category string   `json:"category"`
	Tags     []string `json:"tags"`
	Notes    string   `json:"notes"`
}

type Config struct {
	Meta     Meta   `json:"meta"`
	Settings Settings `json:"settings"`
	Tools    []Tool `json:"tools"`
}

func NewDefaultConfig() *Config {
	return &Config{
		Meta: Meta{
			Version:     "1.0",
			LastUpdated: time.Now().Format("2006-01-02"),
		},
		Settings: Settings{
			ToolDir:   "D:\\PentestTools",
			WSLDistro: "kali-linux",
			Theme:     "dark",
		},
		Tools: []Tool{},
	}
}
