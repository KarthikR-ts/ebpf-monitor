package ai

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"sync"
)

type SystemSnapshot struct {
	TopProcesses map[string]int `json:"top_processes"` // Comm -> Event Count
	RecentNet    []string       `json:"recent_net"`    // List of distinct IPs
	TotalEvents  int            `json:"total_events"`
}

type Aggregator struct {
	mu           sync.Mutex
	topProcesses map[string]int
	recentNet    map[string]bool
	totalEvents  int
}

func NewAggregator() *Aggregator {
	return &Aggregator{
		topProcesses: make(map[string]int),
		recentNet:    make(map[string]bool),
	}
}

func (a *Aggregator) Update(comm string, ip string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	a.topProcesses[comm]++
	if ip != "" && ip != "0.0.0.0" && ip != "<nil>" {
		a.recentNet[ip] = true
	}
	a.totalEvents++
}

func (a *Aggregator) Snapshot() SystemSnapshot {
	a.mu.Lock()
	defer a.mu.Unlock()

	netList := make([]string, 0, len(a.recentNet))
	for ip := range a.recentNet {
		netList = append(netList, ip)
	}

	// Clone topProcesses
	top := make(map[string]int)
	for k, v := range a.topProcesses {
		top[k] = v
	}

	return SystemSnapshot{
		TopProcesses: top,
		RecentNet:    netList,
		TotalEvents:  a.totalEvents,
	}
}

func (a *Aggregator) Reset() {
	a.mu.Lock()
	defer a.mu.Unlock()
	a.topProcesses = make(map[string]int)
	a.recentNet = make(map[string]bool)
	a.totalEvents = 0
}

type Advisor struct {
	apiKey string
}

func NewAdvisor(apiKey string) *Advisor {
	return &Advisor{apiKey: apiKey}
}

func (adv *Advisor) Ask(snapshot SystemSnapshot, userPrompt string) (string, error) {
	if adv.apiKey == "" {
		return "Gemini API Key missing. Simulation: System appears under normal load.", nil
	}

	snapshotJSON, _ := json.MarshalIndent(snapshot, "", "  ")
	prompt := fmt.Sprintf(`You are a Linux System Administrator. 
Analyze this live kernel telemetry snapshot:
%s

The user asks: %s

Provide a brief, technical interpretation of the current system state based ONLY on the data provided.`, string(snapshotJSON), userPrompt)

	reqBody, _ := json.Marshal(map[string]interface{}{
		"contents": []map[string]interface{}{
			{
				"parts": []map[string]interface{}{
					{"text": prompt},
				},
			},
		},
	})

	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=%s", adv.apiKey)

	resp, err := http.Post(url, "application/json", bytes.NewBuffer(reqBody))
	if err != nil {
		return "", fmt.Errorf("failed to call Gemini: %v", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("gemini api error (status %d): %s", resp.StatusCode, string(body))
	}

	var geminiResp struct {
		Candidates []struct {
			Content struct {
				Parts []struct {
					Text string `json:"text"`
				} `json:"parts"`
			} `json:"content"`
		} `json:"candidates"`
	}

	if err := json.NewDecoder(resp.Body).Decode(&geminiResp); err != nil {
		return "", fmt.Errorf("failed to decode Gemini response: %v", err)
	}

	if len(geminiResp.Candidates) == 0 || len(geminiResp.Candidates[0].Content.Parts) == 0 {
		return "No response from AI advisor.", nil
	}

	return geminiResp.Candidates[0].Content.Parts[0].Text, nil
}
