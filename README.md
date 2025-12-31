# 🛡️ eBPF Monitor & SysMind AI

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Go Version](https://img.shields.io/badge/Go-1.21%2B-blue?logo=go)](https://golang.org)
[![eBPF](https://img.shields.io/badge/eBPF-Enabled-green?logo=linux&logoColor=white)](https://ebpf.io)

**SysMind** is an advanced, high-fidelity Linux system observability platform. By leveraging the power of **eBPF (Extended Berkeley Packet Filter)** for deep kernel introspection and **Gemini AI** for intelligent telemetry analysis, SysMind provides unparalleled insights into your system's behavior in real-time.

---

## ✨ Features

### 🔍 Deep Kernel Observability
- **Exec Lifecycle**: Trace every process execution, from shell commands to worker threads.
- **Syscall Auditing**: Monitor system calls with minimal overhead using eBPF probes.
- **Network Insights**: Real-time tracking of TCP/UDP flows, socket creation, and data movement.
- **Topology Mapping**: Dynamic visualization of process hierarchies and network connections.

### 🧠 SysMind AI Assistant
- **Context-Aware Analysis**: A built-in AI advisor (powered by Gemini 2.5 Flash) that digests live kernel telemetry.
- **Conversational Troubleshooting**: Ask "Why is my CPU spiking?" or "Identify suspicious network activity" and get technical, data-driven answers.
- **Automatic Summarization**: Periodic health reports generated from aggregated system events.

### ⚡ Performance & Design
- **Single Binary**: The Go backend, eBPF probes, and React frontend are all bundled into one portable executable.
- **Low Overhead**: Probes are JIT-compiled in the kernel, ensuring negligible impact on system performance.
- **Modern UI**: A sleek, dark-themed dashboard built with React, Tailwind CSS, and Framer Motion for smooth animations.

---

## 🏗️ Architecture

```text
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Linux Kernel   │      │   Go Backend    │      │  Web Frontend   │
│ (eBPF Probes)   ├─────►│ (Data Handler)  ├─────►│ (React/Canvas)  │
└────────┬────────┘      └────────┬────────┘      └─────────────────┘
         │                         │
         ▼                         ▼
   Event Stream              Gemini AI API
```

1. **eBPF Probes**: Written in C, these intercept kernel events.
2. **Go Collector**: Uses `cilium/ebpf` to load probes and consume events via Ring Buffers.
3. **WebSocket Server**: Streams live telemetry to the browser.
4. **React UI**: Visualizes the telemetry and provides the AI chat interface.

---

## 🛠️ Setup & Installation

### 1. Prerequisites

Ensure your system meets the following requirements:
- **OS**: Linux (Kernel 5.8+ recommended for full BTF support)
- **Tooling**:
  - `clang` & `llvm` (for eBPF compilation)
  - `libbpf-dev`
  - `bpftool`
  - `Go 1.21+`
  - `Node.js 18+` & `npm`

**On Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install -y clang llvm libbpf-dev linux-tools-$(uname -r) linux-headers-$(uname -r)
```

### 2. Clone the Repository
```bash
git clone https://github.com/tony-stark/oslabel.git
cd oslabel/ebpf-monitor
```

### 3. Build the Project
The project uses a unified Makefile to handle eBPF generation, frontend building, and final binary compilation.

```bash
make build
```
*Tip: If you don't have `vmlinux.h`, run `make vmlinux` first.*

---

## ⚡ Running

### 1. API Configuration
To enable the **SysMind AI** features, you need a Google Gemini API Key.
1. Get a key from [Google AI Studio](https://aistudio.google.com/).
2. Export it to your environment:
   ```bash
   export GEMINI_API_KEY="your_api_key_here"
   ```

### 2. Start the Monitor
Root privileges are required to attach eBPF probes. Use `sudo -E` to preserve your environment variables.

```bash
sudo -E ./bin/monitor
```

### 3. Access the Dashboard
Open your browser and navigate to:
**[http://localhost:8080](http://localhost:8080)**

---

## 👨‍💻 Development

If you want to modify the components individually:

- **Frontend**:
  ```bash
  cd web
  npm install
  npm run dev
  ```
- **eBPF Probes**:
  Modify C code in `./bpf/`. Run `make generate` to update the Go bindings.
- **Backend**:
  Modify Go code in `./pkg/` and `./cmd/`.

---

## ⚠️ Troubleshooting

- **"BTF not found"**: Ensure your kernel was built with `CONFIG_DEBUG_INFO_BTF=y`. You can check via `cat /boot/config-$(uname -r) | grep BTF`.
- **"Permission Denied"**: You must run the final binary with `sudo`.
- **Gemini Errors**: Check your API quota and ensuring the key is exported correctly. The backend logs will show specific API error messages.

---

---
Built with ❤️ for the Linux community.
