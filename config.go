package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"sync"
)

var (
	config     *Config
	configLock sync.RWMutex
)

func getConfigPath() (string, error) {
	appData := os.Getenv("APPDATA")
	if appData == "" {
		appData = "."
	}
	penTHubDir := filepath.Join(appData, "PenTHub")
	if err := os.MkdirAll(penTHubDir, 0755); err != nil {
		return "", err
	}
	return filepath.Join(penTHubDir, "config.json"), nil
}

func LoadConfig() (*Config, error) {
	configLock.Lock()
	defer configLock.Unlock()

	if config != nil {
		return config, nil
	}

	path, err := getConfigPath()
	if err != nil {
		return nil, err
	}

	data, err := os.ReadFile(path)
	if err != nil {
		if os.IsNotExist(err) {
			config = NewDefaultConfig()
			if err := saveConfigLocked(path); err != nil {
				return nil, err
			}
			return config, nil
		}
		return nil, err
	}

	config = &Config{}
	if err := json.Unmarshal(data, config); err != nil {
		config = NewDefaultConfig()
		return config, nil
	}

	return config, nil
}

func saveConfigLocked(path string) error {
	data, err := json.MarshalIndent(config, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(path, data, 0644)
}

func SaveConfig() error {
	configLock.Lock()
	defer configLock.Unlock()

	path, err := getConfigPath()
	if err != nil {
		return err
	}
	return saveConfigLocked(path)
}

func GetAllTools() []Tool {
	cfg, err := LoadConfig()
	if err != nil {
		return []Tool{}
	}
	return cfg.Tools
}

func AddTool(tool Tool) error {
	cfg, err := LoadConfig()
	if err != nil {
		return err
	}
	cfg.Tools = append(cfg.Tools, tool)
	return SaveConfig()
}

func UpdateTool(tool Tool) error {
	cfg, err := LoadConfig()
	if err != nil {
		return err
	}
	for i, t := range cfg.Tools {
		if t.ID == tool.ID {
			cfg.Tools[i] = tool
			return SaveConfig()
		}
	}
	return nil
}

func DeleteTool(id string) error {
	cfg, err := LoadConfig()
	if err != nil {
		return err
	}
	for i, t := range cfg.Tools {
		if t.ID == id {
			cfg.Tools = append(cfg.Tools[:i], cfg.Tools[i+1:]...)
			return SaveConfig()
		}
	}
	return nil
}

func SearchTools(query string) []Tool {
	cfg, err := LoadConfig()
	if err != nil {
		return []Tool{}
	}
	if query == "" {
		return cfg.Tools
	}

	q := strings.ToLower(query)
	var results []Tool
	for _, t := range cfg.Tools {
		if strings.Contains(strings.ToLower(t.Name), q) ||
			strings.Contains(strings.ToLower(t.Category), q) ||
			arrayContains(t.Tags, q) {
			results = append(results, t)
		}
	}
	return results
}

func arrayContains(arr []string, substr string) bool {
	for _, s := range arr {
		if strings.Contains(strings.ToLower(s), substr) {
			return true
		}
	}
	return false
}
