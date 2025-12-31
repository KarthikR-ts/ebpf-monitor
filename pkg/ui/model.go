package ui

import (
	"fmt"
	"strings"
	"time"

	tea "github.com/charmbracelet/bubbletea"
	"github.com/charmbracelet/lipgloss"
)

const MaxEvents = 20

// Event represents a captured process execution event for the UI
type Event struct {
	Type      string
	Pid       uint32
	Comm      string
	Filename  string
	IP        string
	Port      uint16
	Timestamp time.Time
}

// EventMsg allows us to send events to the Bubble Tea update loop
type EventMsg Event

type Model struct {
	events []Event
	width  int
	height int
}

func NewModel() tea.Model {
	return &Model{
		events: make([]Event, 0),
	}
}

func (m *Model) Init() tea.Cmd {
	return nil
}

func (m *Model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
	switch msg := msg.(type) {
	case tea.KeyMsg:
		switch msg.String() {
		case "q", "ctrl+c":
			return m, tea.Quit
		}
	case EventMsg:
		m.events = append(m.events, Event(msg))
		if len(m.events) > MaxEvents {
			m.events = m.events[1:]
		}
		return m, nil
	case tea.WindowSizeMsg:
		m.width = msg.Width
		m.height = msg.Height
	}
	return m, nil
}

func (m *Model) View() string {
	var s strings.Builder

	// Styles
	headerStyle := lipgloss.NewStyle().
		Bold(true).
		Foreground(lipgloss.Color("#FFFFFF")).
		Background(lipgloss.Color("#008000")). // Green background
		Padding(0, 1).
		MarginBottom(1)

	highlightStyle := lipgloss.NewStyle().
		Foreground(lipgloss.Color("#00FF00")). // Bright green for latest
		Bold(true)

	execStyle := lipgloss.NewStyle().Foreground(lipgloss.Color("#0000FF")).Bold(true)    // Blue
	openStyle := lipgloss.NewStyle().Foreground(lipgloss.Color("#FFFF00")).Bold(true)    // Yellow
	connectStyle := lipgloss.NewStyle().Foreground(lipgloss.Color("#FF00FF")).Bold(true) // Magenta

	// Header
	s.WriteString(headerStyle.Render("eBPF Live Kernel Monitor"))
	s.WriteString("\n")

	// Events
	for i, e := range m.events {
		ts := e.Timestamp.Format("15:04:05")

		var typeStr string
		var info string

		switch e.Type {
		case "EXEC":
			typeStr = execStyle.Render("EXEC")
			info = fmt.Sprintf("FILE: %s", e.Filename)
		case "OPEN":
			typeStr = openStyle.Render("OPEN")
			info = fmt.Sprintf("FILE: %s", e.Filename)
		case "CONNECT":
			typeStr = connectStyle.Render("CONNECT")
			info = fmt.Sprintf("DEST: %s:%d", e.IP, e.Port)
		default:
			typeStr = e.Type
		}

		line := fmt.Sprintf("[%s] %s | PID: %d | COMM: %s | %s", ts, typeStr, e.Pid, e.Comm, info)

		if i == len(m.events)-1 {
			// Highlight the most recent event
			s.WriteString(highlightStyle.Render(line))
		} else {
			s.WriteString(line)
		}
		s.WriteString("\n")
	}

	// Footer
	s.WriteString("\nPress 'q' to quit.\n")

	return s.String()
}
