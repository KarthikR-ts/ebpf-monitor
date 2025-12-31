//go:build ignore

#include "../headers/vmlinux.h"
#include <bpf/bpf_helpers.h>
#include <bpf/bpf_core_read.h>


#define EVENT_EXEC 1
#define EVENT_OPEN 2
#define EVENT_CONNECT 3
#define EVENT_EXIT 4

volatile const u32 filter_uid = 0;
volatile const u32 my_pid = 0;

typedef struct {
	u32 type;
	u32 pid;
	u32 ppid;
	u8 comm[16];
	u8 filename[64];
	u32 dest_ip;
	u16 dest_port;
} event_t;

struct {
	__uint(type, BPF_MAP_TYPE_RINGBUF);
	__uint(max_entries, 1 << 24);
} events SEC(".maps");

struct {
	__uint(type, BPF_MAP_TYPE_HASH);
	__uint(max_entries, 10240);
	__type(key, u32);
	__type(value, u64);
} cpu_start SEC(".maps");

struct {
	__uint(type, BPF_MAP_TYPE_HASH);
	__uint(max_entries, 10240);
	__type(key, u32);
	__type(value, u64);
} cpu_total SEC(".maps");

static __always_inline bool should_trace() {
	u64 id = bpf_get_current_pid_tgid();
	u32 pid = id >> 32;
	u32 uid = bpf_get_current_uid_gid();

	if (my_pid != 0 && pid == my_pid) {
		return false;
	}

	if (filter_uid != 0 && uid != filter_uid) {
		return false;
	}

	return true;
}

static __always_inline u32 get_ppid() {
	struct task_struct *task = (struct task_struct *)bpf_get_current_task();
	struct task_struct *parent;
	u32 ppid = 0;
	bpf_probe_read(&parent, sizeof(parent), &task->real_parent);
	bpf_probe_read(&ppid, sizeof(ppid), &parent->tgid);
	return ppid;
}

SEC("tracepoint/syscalls/sys_enter_execve")
int trace_execve(struct trace_event_raw_sys_enter *ctx) {
	if (!should_trace()) {
		return 0;
	}
	event_t *e;

	e = bpf_ringbuf_reserve(&events, sizeof(*e), 0);
	if (!e) {
		return 0;
	}

	e->type = EVENT_EXEC;
	e->pid = bpf_get_current_pid_tgid() >> 32;
	e->ppid = get_ppid();
	bpf_get_current_comm(&e->comm, sizeof(e->comm));
	
	// For execve, the filename is the first argument (args[0])
	bpf_probe_read_user_str(&e->filename, sizeof(e->filename), (const char *)ctx->args[0]);

	bpf_ringbuf_submit(e, 0);

	return 0;
}

SEC("tracepoint/syscalls/sys_enter_openat")
int trace_openat(struct trace_event_raw_sys_enter *ctx) {
	if (!should_trace()) {
		return 0;
	}
	event_t *e;

	e = bpf_ringbuf_reserve(&events, sizeof(*e), 0);
	if (!e) {
		return 0;
	}

	e->type = EVENT_OPEN;
	e->pid = bpf_get_current_pid_tgid() >> 32;
	e->ppid = get_ppid();
	bpf_get_current_comm(&e->comm, sizeof(e->comm));

	// For openat, the filename is the second argument (args[1])
	bpf_probe_read_user_str(&e->filename, sizeof(e->filename), (const char *)ctx->args[1]);

	bpf_ringbuf_submit(e, 0);

	return 0;
}

SEC("tracepoint/syscalls/sys_enter_connect")
int trace_connect(struct trace_event_raw_sys_enter *ctx) {
	if (!should_trace()) {
		return 0;
	}

	struct sockaddr_in addr;
	// Read sockaddr from user space (arg 1)
	if (bpf_probe_read_user(&addr, sizeof(addr), (void *)ctx->args[1]) < 0) {
		return 0;
	}

	// Filter for IPv4 (AF_INET = 2)
	if (addr.sin_family != 2) {
		return 0;
	}

	event_t *e;
	e = bpf_ringbuf_reserve(&events, sizeof(*e), 0);
	if (!e) {
		return 0;
	}

	e->type = EVENT_CONNECT;
	e->pid = bpf_get_current_pid_tgid() >> 32;
	e->ppid = get_ppid();
	bpf_get_current_comm(&e->comm, sizeof(e->comm));

	e->dest_ip = addr.sin_addr.s_addr;
	e->dest_port = addr.sin_port;

	bpf_ringbuf_submit(e, 0);

	return 0;
}

SEC("tracepoint/sched/sched_process_exit")
int trace_exit(void *ctx) {
	if (!should_trace()) {
		return 0;
	}

	event_t *e;
	e = bpf_ringbuf_reserve(&events, sizeof(*e), 0);
	if (!e) {
		return 0;
	}

	e->type = EVENT_EXIT;
	e->pid = bpf_get_current_pid_tgid() >> 32;
	e->ppid = get_ppid();
	bpf_get_current_comm(&e->comm, sizeof(e->comm));

	bpf_ringbuf_submit(e, 0);

	return 0;
}

SEC("tracepoint/sched/sched_switch")
int trace_sched_switch(struct trace_event_raw_sched_switch *ctx) {
    u32 prev_pid = ctx->prev_pid;
    u32 next_pid = ctx->next_pid;
    u64 now = bpf_ktime_get_ns();

    // Logic for Switching Out (Previous Process)
    u64 *start_time = bpf_map_lookup_elem(&cpu_start, &prev_pid);
    if (start_time) {
        u64 delta = now - *start_time;
        u64 *total = bpf_map_lookup_elem(&cpu_total, &prev_pid);
        if (total) {
            *total += delta;
        } else {
            bpf_map_update_elem(&cpu_total, &prev_pid, &delta, BPF_ANY);
        }
        bpf_map_delete_elem(&cpu_start, &prev_pid);
    }

    // Logic for Switching In (Next Process)
    bpf_map_update_elem(&cpu_start, &next_pid, &now, BPF_ANY);

    return 0;
}

char LICENSE[] SEC("license") = "GPL";

