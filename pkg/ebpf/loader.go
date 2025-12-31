package ebpf

//go:generate go run github.com/cilium/ebpf/cmd/bpf2go -target bpfel Bpf ../../bpf/probes.c -- -I../../headers
