.PHONY: all vmlinux generate build run clean frontend

all: generate build

vmlinux:
	@which bpftool > /dev/null || (echo "bpftool not found. Please install it." && exit 1)
	bpftool btf dump file /sys/kernel/btf/vmlinux format c > headers/vmlinux.h

generate:
	go generate ./...

frontend:
	cd web && npm install && npm run build
	rm -rf cmd/server/dist
	cp -r web/dist cmd/server/dist

build: frontend generate
	mkdir -p bin
	go build -tags netgo -o bin/monitor ./cmd/server

run: build
	sudo ./bin/monitor

clean:
	rm -rf bin
	rm -f headers/vmlinux.h
	rm -rf web/dist
	rm -rf cmd/server/dist
