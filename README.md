# eBPF Monitor & SysMind AI

An advanced, high-performance Linux system monitor powered by eBPF and Gemini AI. This tool provides real-time visibility into kernel events, process lifecycles, and network traffic, combined with an AI-driven "SysMind" assistant that analyzes your system's health.

## 🚀 Features

- **Live Topology**: Real-time visualization of process relationships and communication.
- **Syscall Inspector**: Intercept and log system calls as they happen.
- **Network Traffic**: Monitor socket connections and data flow.
- **Process Manager**: A modern "Top" replacement with context-switch precision.
- **SysMind AI**: A conversational assistant that understands your kernel telemetry (Gemini 2.5 Flash).
- **Unified Binary**: The entire stack (Probes, Backend, Frontend) is compiled into a single executable.

## 🛠️ Prerequisites

- Linux Kernel 5.8+ (with BTF enabled)
- `bpftool` installed
- Go 1.21+
- Node.js & npm (for building the frontend)

## 📦 Building

To build the unified standalone binary:

```bash
make build
```

The resulting binary will be located at `./bin/monitor`.

## ⚡ Running

The monitor requires root privileges to attach eBPF probes. To enable AI features, you must provide a Gemini API Key.

```bash
export GEMINI_API_KEY="your_api_key_here"
sudo -E ./bin/monitor
```

Then visit **http://localhost:8080** in your browser.

## 🏗️ Project Structure

- `bpf/`: C code for eBPF probes.
- `cmd/server/`: Go backend and asset embedding logic.
- `pkg/ai/`: Gemini AI integration and system state aggregation.
- `pkg/ebpf/`: Go bindings for BPF programs.
- `web/`: React + Vite + Tailwind frontend.
- `Makefile`: Unified build pipeline.

## 📝 License

MIT
