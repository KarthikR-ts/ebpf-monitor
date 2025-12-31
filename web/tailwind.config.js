/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            colors: {
                background: "#020617",
                panel: "#0f172a",
                border: "#1e293b",
                accent: "#10b981",
                danger: "#ef4444",
                syscall: "#f59e0b",
            },
        },
    },
    plugins: [],
}
