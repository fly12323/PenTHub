package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

func LaunchTool(id string) error {
	cfg, err := LoadConfig()
	if err != nil {
		return fmt.Errorf("加载配置失败: %v", err)
	}

	for _, tool := range cfg.Tools {
		if tool.ID == id {
			switch tool.Type {
			case "exe":
				return launchExe(tool.Path)
			case "wsl_cli":
				return launchWSL(tool.Command)
			case "web":
				return launchWeb(tool.URL)
			default:
				return fmt.Errorf("未知工具类型: %s", tool.Type)
			}
		}
	}
	return fmt.Errorf("未找到工具: %s", id)
}

func launchExe(path string) error {
	if _, err := os.Stat(path); os.IsNotExist(err) {
		return fmt.Errorf("文件不存在: %s", path)
	}

	cmd := exec.Command(path)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	cmd.Stdin = os.Stdin

	return cmd.Start()
}

func launchWSL(command string) error {
	// 使用 wsl -e kali-linux <command> 直接执行
	cmd := exec.Command("wsl", "-e", "kali-linux", "bash", "-c", command)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	cmd.Stdin = os.Stdin

	return cmd.Start()
}

func launchWeb(url string) error {
	// 使用 cmd /c start 打开默认浏览器
	cmd := exec.Command("cmd", "/c", "start", url)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	cmd.Stdin = os.Stdin

	return cmd.Start()
}

func GetSettings() Settings {
	cfg, err := LoadConfig()
	if err != nil {
		return Settings{
			ToolDir:   "D:\\PentestTools",
			WSLDistro: "kali-linux",
			Theme:     "dark",
		}
	}
	return cfg.Settings
}

func UpdateSettings(settings Settings) error {
	cfg, err := LoadConfig()
	if err != nil {
		return err
	}
	cfg.Settings = settings
	return SaveConfig()
}

func generateID(name string) string {
	// 简单的 ID 生成: name的前两个字符 + 3位随机数
	l := 2
	if len(name) < 2 {
		l = len(name)
	}
	prefix := strings.ToLower(name[:l])
	return fmt.Sprintf("%s-%03d", prefix, len(name)%1000)
}
