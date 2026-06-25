/** @type {import('tailwindcss').Config} */
import plugin from "tailwindcss-animate";

export default {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
                "3xl": "1.75rem"
            },
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))"
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))"
                },
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))"
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))"
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))"
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))"
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))"
                },
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                chart: {
                    1: "hsl(var(--chart-1))",
                    2: "hsl(var(--chart-2))",
                    3: "hsl(var(--chart-3))",
                    4: "hsl(var(--chart-4))",
                    5: "hsl(var(--chart-5))"
                },
                brand: {
                    primary: "#019CDA",
                    secondary: "#0178A8",
                    dark: "#03262C",
                    midnight: "#014A66",
                    muted: "#0178A8",
                    teal100: "#E8F4FC",
                    teal200: "#B3E3F5",
                    grey50: "#F4F6F8",
                    grey200: "#D5D8DD",
                    grey500: "#6F7A81",
                    white: "#FFFFFF"
                }
            },
            fontFamily: {
                display: ["'Playfair Display'", "serif"],
                sans: ["'Manrope'", "sans-serif"]
            },
            boxShadow: {
                "elevate": "0 24px 48px rgba(3, 38, 44, 0.12)",
                "hover": "0 12px 24px rgba(1, 156, 218, 0.18)"
            },
            letterSpacing: {
                "wide-md": "0.02em"
            },
            fontSize: {
                "7xl": ["4.5rem", { lineHeight: "1.3" }],
                "4xl": ["2.5rem", { lineHeight: "3.2rem" }],
                "3xl": ["2rem", { lineHeight: "2.8rem" }]
            }
        }
    },
    plugins: [plugin]
};
